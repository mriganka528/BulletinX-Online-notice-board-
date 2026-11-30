import { NextResponse } from "next/server";
import { sendMail } from "@/lib/sendMail";
import { emailSchema } from "@/schemas/emailSection/emailSchema";
import prismadb from "@/lib/prismadb";
import { getCurrentAdmin } from "@/lib/adminAuth";

export async function POST(request: Request) {
    try {
        // Authenticate the user
        const admin = await getCurrentAdmin();
        if (!admin) {
            return NextResponse.json(
                { success: false, message: "Authentication error" },
                { status: 401 }
            );
        }

        const body = await request.json().catch(() => null);
        const { emailAddress, subject, message } = body ?? {};

        // Validate input
        const validation = emailSchema.safeParse({ emailAddress, subject, message });
        if (!validation.success) {
            return NextResponse.json(
                { success: false, message: "Validation failed", errors: validation.error.errors },
                { status: 400 }
            );
        }

        // Get subscribed user by email
        const subscribedUser = await prismadb.subscriber.findUnique({
            where: { email: emailAddress },
            select: { id: true, email: true },
        });

        if (!subscribedUser) {
            return NextResponse.json(
                { success: false, message: "Subscribed user not found" },
                { status: 404 }
            );
        }

        // Send email
        const delivered = await sendMail(subscribedUser.email, subject, message);
        if (delivered) {
            await prismadb.adminSubscribedUser.upsert({
                where: { adminId_subscribedUserId: { adminId: admin.id, subscribedUserId: subscribedUser.id } },
                create: { adminId: admin.id, subscribedUserId: subscribedUser.id },
                update: {},
            });
            return NextResponse.json(
                { success: true, message: "Message sent successfully" },
                { status: 200 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Failed to send message due to routing error",
            },
            { status: 503 }
        );
    } catch (error) {
        console.error("Error Sending message", error);
        return NextResponse.json(
            {
                success: false,
                message: "Internal Server Error",
            },
            { status: 500 }
        );
    }
}
