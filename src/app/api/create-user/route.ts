import { Prisma } from "@prisma/client";
import prismadb from "@/lib/prismadb";
import { userSchema } from "@/schemas/user/userSchema";
import { NextResponse } from "next/server";
export async function POST(req: Request) {
    try {
        const body = await req.json().catch(() => null);
        const validationResult = userSchema.safeParse(body);
        if (!validationResult.success) {
            return NextResponse.json(
                { success: false, message: "Validation failed", errors: validationResult.error.errors },
                { status: 400 }
            );
        }
        const { name, email, feedback } = validationResult.data
        const existingUser = await prismadb.subscriber.findUnique({
            where: {
                email
            }
        })
        if (existingUser) {
            return NextResponse.json({
                success: false, message: "You have already subscribed to our newsletter"
            }, { status: 409 })
        }
        await prismadb.subscriber.create({
            data: {
                name,
                email,
                feedback
            }
        })
        return NextResponse.json({
            success: true, message: "You have successfully subscribed to our newsletter"
        }, { status: 200 })
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            return NextResponse.json({ success: false, message: "You have already subscribed to our newsletter" }, { status: 409 });
        }
        console.error("Error creating user: ", error);
        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}
