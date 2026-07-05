import { NextRequest, NextResponse } from 'next/server';
import { guardLead, getClientIp } from '@/lib/lead-guard';

const STRAPI_API_URL = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://cms.henrybarefoot.com/api';
const STRAPI_API_KEY = process.env.STRAPI_API_KEY;

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const ipAddress = getClientIp(request);

        // Shared anti-spam guard. This form has a real UI widget → require Turnstile.
        const guard = await guardLead(body, {
            route: 'audit-lead',
            ip: ipAddress,
            requireTurnstile: true,
        });
        if (!guard.ok) {
            if (guard.kind === 'reject') {
                return NextResponse.json({ success: false, error: guard.error }, { status: guard.status });
            }
            // Fake success — bot believes it won, nothing is saved.
            return NextResponse.json(
                { success: true, message: 'Audit lead submitted successfully' },
                { status: 200 }
            );
        }

        const userAgent = request.headers.get('user-agent') || 'unknown';
        const referrer = request.headers.get('referer') || request.headers.get('referrer') || '';

        // Save to Strapi
        // This assumes the collection type is 'audit-submissions'
        const strapiResponse = await fetch(`${STRAPI_API_URL}/audit-submissions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(STRAPI_API_KEY && { 'Authorization': `Bearer ${STRAPI_API_KEY}` }),
            },
            body: JSON.stringify({
                data: {
                    name: body.name,
                    email: body.email,
                    websiteUrl: body.websiteUrl,
                    overallScore: body.overallScore,
                    auditData: body.auditData, // Full JSON report for n8n to process
                    submittedAt: new Date().toISOString(),
                    ipAddress,
                    userAgent,
                    referrer,
                },
            }),
        });

        if (!strapiResponse.ok) {
            const errorText = await strapiResponse.text();
            console.error('Strapi API error:', errorText);
            return NextResponse.json(
                { success: false, error: 'Failed to save submission' },
                { status: strapiResponse.status }
            );
        }

        const data = await strapiResponse.json();

        return NextResponse.json({
            success: true,
            submissionId: data.data.id,
            message: 'Audit lead submitted successfully'
        }, { status: 200 });

    } catch (error) {
        console.error('Audit lead submission error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
