import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  try {
    const { firstName, lastName, email, subject, message } = await request.json();

    // Validate required fields
    if (!firstName || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Use your verified domain
    const fromEmail = 'contact@sviostechnologies.com'; // Now verified and ready to use
    const toEmail = process.env.TO_EMAIL || 'info@sviostechnologies.com';

    console.log('Attempting to send email with Resend...');
    console.log('API Key exists:', !!process.env.RESEND_API_KEY);
    console.log('From:', fromEmail);
    console.log('To:', toEmail);

    // Send email using Resend
    const { data, error } = await resend.emails.send({
      from: `Contact Form <${fromEmail}>`,
      to: [toEmail],
      replyTo: email, // User can be reached at their email
      subject: `Contact Form: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #dc2626; padding-bottom: 10px;">
            New Contact Form Submission
          </h2>
          <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Name:</strong> ${firstName} ${lastName || ''}</p>
            <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
            <p><strong>Subject:</strong> ${subject}</p>
          </div>
          <div style="background-color: #ffffff; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
            <h3 style="color: #555; margin-top: 0;">Message:</h3>
            <div style="white-space: pre-wrap; line-height: 1.5;">${message}</div>
          </div>
          <p style="color: #666; font-size: 12px; margin-top: 20px;">
            This email was sent from the SVIOS Technologies contact form.
          </p>
        </div>
      `,
    });

    if (error) {
      console.error('Resend error details:', error);
      
      // Provide more specific error messages based on error type
      let errorMessage = 'Failed to send email. Please try again later.';
      
      if (typeof error === 'object' && error !== null) {
        if ('message' in error && typeof error.message === 'string') {
          if (error.message.includes('API key')) {
            errorMessage = 'Email service configuration issue. Please contact the administrator.';
          } else if (error.message.includes('domain')) {
            errorMessage = 'Email domain not verified. Please contact the administrator.';
          } else if (error.message.includes('rate limit')) {
            errorMessage = 'Too many requests. Please try again later.';
          }
        }
      }
      
      return NextResponse.json(
        { error: errorMessage, details: process.env.NODE_ENV === 'development' ? error : undefined },
        { status: 500 }
      );
    }

    console.log('Email sent successfully:', data);
    
    return NextResponse.json(
      { 
        success: true, 
        message: 'Email sent successfully',
        id: data?.id 
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Contact API error:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? String(error) : undefined
      },
      { status: 500 }
    );
  }
}