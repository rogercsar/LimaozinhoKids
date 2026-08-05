import { NextResponse } from 'next/server';
import { createEmployee, updateEmployee } from '@/app/actions/users';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { isEditing, id, ...data } = body;

        let result;
        if (isEditing && id) {
            result = await updateEmployee(id, data);
        } else {
            result = await createEmployee(data);
        }

        if (!result.success) {
            return NextResponse.json({ error: result.error || 'Erro ao processar requisição.' }, { status: 400 });
        }

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('API /api/employees error:', error);
        return NextResponse.json({ error: error.message || 'Erro interno do servidor.' }, { status: 500 });
    }
}
