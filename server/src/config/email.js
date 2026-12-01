import nodemailer from 'nodemailer';
import { escapeHtml } from '../utils/sanitize.js';

export function isSmtpConfigured() {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!host || !user || !pass) return false;
  if (host === 'smtp.example.com' || pass === 'replace_with_smtp_password') return false;
  return true;
}

function createTransporter() {
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function getFromAddress() {
  return process.env.SMTP_FROM || `MatitanNova <${process.env.SMTP_USER}>`;
}

export async function sendEnquiryNotifications(enquiry, companyEmailOverride) {
  if (!isSmtpConfigured()) {
    return {
      smtpConfigured: false,
      companyEmailSent: false,
      clientAckSent: false,
    };
  }

  const transporter = createTransporter();
  const companyTo =
    companyEmailOverride ||
    process.env.COMPANY_NOTIFICATION_EMAIL ||
    'info@matitannova.com';
  const fromAddress = getFromAddress();

  const safeRef = escapeHtml(enquiry.referenceId);
  const safeName = escapeHtml(enquiry.name);
  const safeEmail = escapeHtml(enquiry.email);
  const safePhone = escapeHtml(enquiry.phone);
  const safeCompany = escapeHtml(enquiry.company || 'Not specified');
  const safeService = escapeHtml(enquiry.service);
  const safeBudget = escapeHtml(enquiry.budget);
  const safeTimeline = escapeHtml(enquiry.timeline);
  const safeDescription = escapeHtml(enquiry.description).replaceAll('\n', '<br />');

  let companyEmailSent = false;
  let clientAckSent = false;

  try {
    await transporter.sendMail({
      from: fromAddress,
      to: companyTo,
      replyTo: enquiry.email,
      subject: `[MatitanNova Enquiry ${safeRef}] ${enquiry.service} — ${enquiry.name}`,
      text: [
        `New Client Enquiry (${enquiry.referenceId})`,
        `Client Name: ${enquiry.name}`,
        `Email: ${enquiry.email}`,
        `Phone: ${enquiry.phone}`,
        `Company: ${enquiry.company || 'Not specified'}`,
        `Service: ${enquiry.service}`,
        `Budget: ${enquiry.budget}`,
        `Timeline: ${enquiry.timeline}`,
        '',
        enquiry.description,
      ].join('\n'),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; background: #080D19; color: #FFFFFF; border: 1px solid #17243A; border-radius: 12px; overflow: hidden;">
          <div style="padding: 24px; background: linear-gradient(135deg, #2677FF, #8257FF);">
            <p style="margin: 0 0 4px; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase;">MatitanNova Client Enquiry</p>
            <h1 style="margin: 0; font-size: 20px;">Reference: ${safeRef}</h1>
          </div>
          <div style="padding: 24px;">
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr><td style="padding: 8px 0; color: #94A3B8; width: 140px;">Client</td><td style="padding: 8px 0; font-weight: 600;">${safeName}</td></tr>
              <tr><td style="padding: 8px 0; color: #94A3B8;">Email</td><td style="padding: 8px 0; color: #32D5F5;">${safeEmail}</td></tr>
              <tr><td style="padding: 8px 0; color: #94A3B8;">Phone</td><td style="padding: 8px 0;">${safePhone}</td></tr>
              <tr><td style="padding: 8px 0; color: #94A3B8;">Company</td><td style="padding: 8px 0;">${safeCompany}</td></tr>
              <tr><td style="padding: 8px 0; color: #94A3B8;">Service</td><td style="padding: 8px 0;">${safeService}</td></tr>
              <tr><td style="padding: 8px 0; color: #94A3B8;">Budget</td><td style="padding: 8px 0;">${safeBudget}</td></tr>
              <tr><td style="padding: 8px 0; color: #94A3B8;">Timeline</td><td style="padding: 8px 0;">${safeTimeline}</td></tr>
            </table>
            <div style="margin-top: 18px; padding: 16px; background: #10182B; border-radius: 8px;">
              <p style="margin: 0; line-height: 1.6;">${safeDescription}</p>
            </div>
          </div>
        </div>
      `,
    });
    companyEmailSent = true;
  } catch (err) {
    console.error('[MatitanNova Email] Company notification failed:', err.message);
  }

  try {
    await transporter.sendMail({
      from: fromAddress,
      to: enquiry.email,
      subject: `We received your enquiry (${safeRef}) — MatitanNova`,
      text: `Hello ${enquiry.name},\n\nThank you for contacting MatitanNova. Your enquiry (${enquiry.referenceId}) regarding ${enquiry.service} has been received.\n\nMatitanNova · https://matitannova.com`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #080D19; color: #FFFFFF; border-radius: 12px; padding: 24px;">
          <h1 style="margin: 0; font-size: 20px;">Matitan<span style="color: #32D5F5;">Nova</span></h1>
          <p style="color: #94A3B8; font-size: 13px;">Innovating Today. Engineering Tomorrow.</p>
          <p>Hello <strong>${safeName}</strong>,</p>
          <p>We received your enquiry (<strong style="color: #32D5F5;">${safeRef}</strong>) for <strong>${safeService}</strong>. Our engineering team will review and respond shortly.</p>
        </div>
      `,
    });
    clientAckSent = true;
  } catch (err) {
    console.error('[MatitanNova Email] Client acknowledgement failed:', err.message);
  }

  return { smtpConfigured: true, companyEmailSent, clientAckSent };
}

export async function sendAdminSecurityEmail({ to, subject, heading, bodyText, actionUrl, actionLabel }) {
  if (!isSmtpConfigured()) {
    return { sent: false, smtpConfigured: false };
  }
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: getFromAddress(),
      to,
      subject,
      text: `${heading}\n\n${bodyText}\n\n${actionUrl || ''}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #080D19; color: #FFFFFF; border: 1px solid #17243A; border-radius: 12px; padding: 28px;">
          <h2 style="margin: 0 0 12px; color: #32D5F5;">${escapeHtml(heading)}</h2>
          <p style="line-height: 1.6; color: #E2E8F0;">${escapeHtml(bodyText)}</p>
          ${
            actionUrl
              ? `<p style="margin-top: 22px;"><a href="${escapeHtml(actionUrl)}" style="display: inline-block; padding: 12px 20px; background: #2677FF; color: #FFFFFF; border-radius: 8px; text-decoration: none; font-weight: bold;">${escapeHtml(actionLabel || 'Open Link')}</a></p>`
              : ''
          }
        </div>
      `,
    });
    return { sent: true, smtpConfigured: true };
  } catch (err) {
    console.error('[MatitanNova Security Email] Failed:', err.message);
    return { sent: false, smtpConfigured: true };
  }
}
