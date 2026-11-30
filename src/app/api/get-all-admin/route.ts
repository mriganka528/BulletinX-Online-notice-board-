import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { getWorkspaceContext } from "@/lib/workspaces";


export async function GET() {
    try {
        //  Authenticate the user
        const workspace = await getWorkspaceContext();
    if (!workspace) {
            return NextResponse.json(
                { success: false, message: "Authentication error" },
                { status: 401 }
            );
        }
        // get all admin from the database
        const teamId = workspace.selected?.id;
        const admin = await prismadb.admin.findMany({
            ...(teamId && { where: { OR: [{ ownedTeams: { some: { id: teamId } } }, { teamMemberships: { some: { teamId } } }] } }),
            select: { id: true, firstName: true, middleName: true, lastName: true },
            orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
        })
        return NextResponse.json({ success: true, admin }, { status: 200 });


    } catch (error) {

        console.error(error)
        return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });

    }
}
