import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { createApp } from '../src/app.js';
import { Admin } from '../src/models/Admin.js';
import { ensureDefaultData } from '../src/scripts/seedDefaults.js';
import { generateTotpCode } from '../src/utils/security.js';

let mongod;
let app;
let superAdminToken;
let editorToken;
let supportToken;

describe('MatitanNova Complete Admin Panel & Security Integration', () => {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'matitannova-super-secret-integration-key-2026';

    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    await ensureDefaultData();

    const superHash = await Admin.hashPassword('SuperAdminPass#2026');
    await Admin.create({
      name: 'Nilothpol Koner',
      email: 'nilothpol@matitannova.com',
      passwordHash: superHash,
      role: 'SUPER_ADMIN',
      isVerified: true,
      isActive: true,
    });

    app = createApp();
  }, 60000);

  afterAll(async () => {
    await disconnectDatabase();
    if (mongod) await mongod.stop();
  });

  it('Enforces invitation-only signup, email verification, refresh rotation, and login', async () => {
    // 1. Unauthenticated signup without invitation fails
    const badSignup = await request(app).post('/api/admin/auth/signup').send({
      name: 'Intruder',
      email: 'intruder@example.com',
      password: 'Password1234',
      confirmPassword: 'Password1234',
      invitationToken: 'invalidtoken1234567890',
    });
    expect(badSignup.status).toBe(403);

    // 2. Super Admin logs in with cookie jar
    const agent = request.agent(app);
    const loginRes = await agent
      .post('/api/admin/auth/login')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        email: 'nilothpol@matitannova.com',
        password: 'SuperAdminPass#2026',
        rememberMe: true,
      });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.accessToken).toBeTruthy();
    superAdminToken = loginRes.body.accessToken;

    // 3. Refresh token rotation works via HttpOnly cookie + CSRF header
    const refreshRes = await agent
      .post('/api/admin/auth/refresh')
      .set('X-Requested-With', 'XMLHttpRequest');
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.accessToken).toBeTruthy();
    superAdminToken = refreshRes.body.accessToken;

    // 4. Super Admin invites an EDITOR and a SUPPORT user
    const invEditor = await request(app)
      .post('/api/admin/team/invite')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ email: 'editor@matitannova.com', role: 'EDITOR' });
    expect(invEditor.status).toBe(201);
    const editorInviteToken = invEditor.body.oneTimeToken;

    const invSupport = await request(app)
      .post('/api/admin/team/invite')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ email: 'support@matitannova.com', role: 'SUPPORT' });
    expect(invSupport.status).toBe(201);
    const supportInviteToken = invSupport.body.oneTimeToken;

    // 5. Invited users sign up
    const signupEd = await request(app).post('/api/admin/auth/signup').send({
      name: 'Content Editor',
      email: 'editor@matitannova.com',
      password: 'EditorPass#2026',
      confirmPassword: 'EditorPass#2026',
      invitationToken: editorInviteToken,
    });
    expect(signupEd.status).toBe(201);

    const signupSup = await request(app).post('/api/admin/auth/signup').send({
      name: 'Support Lead',
      email: 'support@matitannova.com',
      password: 'SupportPass#2026',
      confirmPassword: 'SupportPass#2026',
      invitationToken: supportInviteToken,
    });
    expect(signupSup.status).toBe(201);

    // Reusing invitation fails
    const reuseRes = await request(app).post('/api/admin/auth/signup').send({
      name: 'Replay',
      email: 'editor@matitannova.com',
      password: 'EditorPass#2026',
      confirmPassword: 'EditorPass#2026',
      invitationToken: editorInviteToken,
    });
    expect(reuseRes.status).toBe(403);

    // Unverified login blocked
    const unverifiedLogin = await request(app).post('/api/admin/auth/login').send({
      email: 'editor@matitannova.com',
      password: 'EditorPass#2026',
    });
    expect(unverifiedLogin.status).toBe(403);

    // Verify emails in DB directly as simulated email click (mark verified)
    await Admin.updateMany(
      { email: { $in: ['editor@matitannova.com', 'support@matitannova.com'] } },
      { $set: { isVerified: true } },
    );

    const edLogin = await request(app).post('/api/admin/auth/login').send({
      email: 'editor@matitannova.com',
      password: 'EditorPass#2026',
    });
    expect(edLogin.status).toBe(200);
    editorToken = edLogin.body.accessToken;

    const supLogin = await request(app).post('/api/admin/auth/login').send({
      email: 'support@matitannova.com',
      password: 'SupportPass#2026',
    });
    expect(supLogin.status).toBe(200);
    supportToken = supLogin.body.accessToken;
  }, 15000);

  it('Enforces backend RBAC across SUPER_ADMIN, EDITOR, and SUPPORT roles', async () => {
    // EDITOR cannot access team management, security center, or company settings
    const edTeam = await request(app)
      .get('/api/admin/team')
      .set('Authorization', `Bearer ${editorToken}`);
    expect(edTeam.status).toBe(403);

    const edSec = await request(app)
      .get('/api/admin/security/overview')
      .set('Authorization', `Bearer ${editorToken}`);
    expect(edSec.status).toBe(403);

    const edCompanySettings = await request(app)
      .put('/api/admin/settings')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ companyEmail: 'hacked@example.com' });
    expect(edCompanySettings.status).toBe(403);

    // SUPPORT cannot create projects or modify settings
    const supProject = await request(app)
      .post('/api/admin/projects')
      .set('Authorization', `Bearer ${supportToken}`)
      .send({
        title: 'Blocked',
        category: 'Web',
        description: 'Should be rejected by backend RBAC.',
      });
    expect(supProject.status).toBe(403);

    // SUPER_ADMIN cannot self-demote/promote or suspend self
    const me = await request(app)
      .get('/api/admin/auth/me')
      .set('Authorization', `Bearer ${superAdminToken}`);
    const selfSuspend = await request(app)
      .patch(`/api/admin/team/${me.body.admin.id}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ isActive: false });
    expect(selfSuspend.status).toBe(403);
  });

  it('Handles Projects CRUD, Image Upload, Services CRUD, Enquiries, and Dashboard Stats', async () => {
    // Public enquiry submission
    const enqSubmit = await request(app).post('/api/enquiries').send({
      fullName: 'Rohan Mehta',
      email: 'rohan@company.com',
      phone: '+91 98111 22334',
      companyName: 'Mehta Digital',
      service: 'AI & Machine Learning',
      budget: '$5,000 - $15,000',
      timeline: '1 - 2 Months',
      description: 'Need an intelligent document classification and workflow portal.',
    });
    expect(enqSubmit.status).toBe(201);

    // SUPPORT views and updates enquiry status
    const enqList = await request(app)
      .get('/api/admin/enquiries')
      .set('Authorization', `Bearer ${supportToken}`);
    expect(enqList.status).toBe(200);
    expect(enqList.body.enquiries.length).toBe(1);

    const enqId = enqList.body.enquiries[0]._id;
    const enqPatch = await request(app)
      .patch(`/api/admin/enquiries/${enqId}`)
      .set('Authorization', `Bearer ${supportToken}`)
      .send({ status: 'In Progress', internalNotes: 'Technical scoping scheduled.' });
    expect(enqPatch.status).toBe(200);
    expect(enqPatch.body.enquiry.status).toBe('In Progress');

    // Upload multiple PNG thumbnails
    const dummyPng = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
      'hex',
    );
    const uploadRes = await request(app)
      .post('/api/admin/projects/upload-multiple')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .attach('images', dummyPng, 'thumb-1.png')
      .attach('images', dummyPng, 'thumb-2.png');
    expect(uploadRes.status).toBe(201);
    expect(uploadRes.body.urls).toHaveLength(2);

    // Clean up uploaded test files
    for (const relUrl of uploadRes.body.urls) {
      const uploadedPath = path.resolve(process.cwd(), 'server', relUrl.replace(/^\//, ''));
      if (fs.existsSync(uploadedPath)) fs.unlinkSync(uploadedPath);
    }

    // Create project with label, shortDescription, architectureHighlights, technologies, links, thumbnails & toggles
    const projCreate = await request(app)
      .post('/api/admin/projects')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        title: 'Quantum Mesh Console',
        label: 'Flagship Build',
        category: 'Cloud & DevOps',
        shortDescription: 'Real-time distributed cluster observability console.',
        description: 'Distributed observability dashboard for enterprise services.',
        architectureHighlights: ['Zero-trust API mesh', 'Sub-50ms metric streaming'],
        technologies: ['React', 'Node.js', 'MongoDB'],
        thumbnails: uploadRes.body.urls,
        githubUrl: 'https://github.com/nilothpolkoner/quantum-mesh',
        liveUrl: 'https://matitannova.com',
        isPublished: true,
        isFeatured: true,
        isSample: true,
      });
    expect(projCreate.status).toBe(201);
    expect(projCreate.body.project.label).toBe('Flagship Build');
    expect(projCreate.body.project.thumbnails).toHaveLength(2);
    expect(projCreate.body.project.architectureHighlights).toHaveLength(2);
    expect(projCreate.body.project.isSample).toBe(true);
    const projId = projCreate.body.project._id;

    // Dashboard stats reflect real MongoDB counts
    const stats = await request(app)
      .get('/api/admin/dashboard/stats')
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(stats.status).toBe(200);
    expect(stats.body.stats.totalEnquiries).toBe(1);
    expect(stats.body.stats.totalAdminUsers).toBe(3);
    expect(stats.body.charts.enquiryStatus.length).toBeGreaterThanOrEqual(1);
    expect(stats.body.activityTimeline.length).toBeGreaterThanOrEqual(1);

    // Delete created test project
    const projDel = await request(app)
      .delete(`/api/admin/projects/${projId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(projDel.status).toBe(200);
  });

  it('Supports TOTP MFA setup, verification, and Security Center audit overview', async () => {
    const setupRes = await request(app)
      .post('/api/admin/auth/mfa/setup')
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(setupRes.status).toBe(200);
    const secret = setupRes.body.secret;
    const code = generateTotpCode(secret);

    const verifyRes = await request(app)
      .post('/api/admin/auth/mfa/verify')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ code });
    expect(verifyRes.status).toBe(200);

    // Login without MFA code now prompts 202 mfaRequired
    const needMfa = await request(app).post('/api/admin/auth/login').send({
      email: 'nilothpol@matitannova.com',
      password: 'SuperAdminPass#2026',
    });
    expect(needMfa.status).toBe(202);
    expect(needMfa.body.mfaRequired).toBe(true);

    // Login with valid MFA code succeeds
    const withMfa = await request(app).post('/api/admin/auth/login').send({
      email: 'nilothpol@matitannova.com',
      password: 'SuperAdminPass#2026',
      mfaCode: generateTotpCode(secret),
    });
    expect(withMfa.status).toBe(200);

    // Security center overview
    const secRes = await request(app)
      .get('/api/admin/security/overview')
      .set('Authorization', `Bearer ${withMfa.body.accessToken}`);
    expect(secRes.status).toBe(200);
    expect(secRes.body.mfaEnabled).toBe(true);
    expect(secRes.body.auditLogs.length).toBeGreaterThan(0);
  });
});
