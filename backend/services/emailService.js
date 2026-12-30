import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let cachedTransporter = null;

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    return null;
  }
  cachedTransporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
  return cachedTransporter;
}

/**
 * Optional SMTP notification for saved enquiries.
 * Never throws or blocks enquiry persistence when SMTP is unconfigured.
 */
export async function sendEnquiryNotification(enquiry) {
  const transporter = getTransporter();
  const recipient = env.smtp.notifyTo || env.smtp.user;

  if (!transporter || !recipient) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  try {
    await transporter.sendMail({
      from: env.smtp.from || env.smtp.user,
      to: recipient,
      subject: `[${enquiry.referenceId}] New ${enquiry.type.toUpperCase()} Enquiry from ${enquiry.customerName}`,
      text: [
        `Reference ID: ${enquiry.referenceId}`,
        `Customer: ${enquiry.customerName}`,
        `Mobile: ${enquiry.mobileNumber}`,
        `Email: ${enquiry.email || 'Not provided'}`,
        `Subject: ${enquiry.subject || enquiry.packageTitle || enquiry.destination || 'General Enquiry'}`,
        `Message: ${enquiry.message || enquiry.additionalRequirements || enquiry.additionalRequests || ''}`,
      ].join('\n'),
    });
    return { sent: true };
  } catch (error) {
    console.warn('[email] Failed to send optional enquiry notification:', error.message);
    return { sent: false, reason: error.message };
  }
}
