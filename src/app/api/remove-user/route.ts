import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { getCurrentAdmin } from "@/lib/adminAuth";

export async function DELETE(req: Request) {
    try {
        // Check authentication
        if (!await getCurrentAdmin()) {
            return NextResponse.json(
                { success: false, message: "Authentication error" },
                { status: 401 }
            );
        }

        // Parse request body
        const body = await req.json().catch(() => null);
        const user_id = typeof body?.user_id === "string" ? body.user_id.trim() : "";
        if (!user_id) {
            return NextResponse.json(
                { success: false, message: "Subscriber id is required" },
                { status: 400 }
            );
        }

        // Check if notice exists
        const existingUser = await prismadb.subscriber.findUnique({
            where: { id: user_id },
        });

        if (!existingUser) {
            return NextResponse.json(
                { success: false, message: "Subscriber not found" },
                { status: 404 }
            );
        }

        // Delete notice
        await prismadb.subscriber.delete({
            where: { id: user_id },
        });

        return NextResponse.json(
            { success: true, message: "Subscriber deleted successfully" },
            { status: 200 }
        );

    } catch (error) {
        console.error("Error deleting notice:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}
