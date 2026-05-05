'use server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function createEmployee(employeeData: any) {
    const { email, password, full_name, ...profileData } = employeeData;

    try {
        // 1. Create Auth User
        const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: { full_name }
        });

        if (authError) throw authError;

        // 2. Map Role and Role ID
        let dbRole = 'employee';
        let roleId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33'; // Default Funcionário

        if (profileData.role === 'admin') {
            dbRole = 'admin';
            roleId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
        } else if (profileData.role === 'manager') {
            dbRole = 'employee'; // Use employee for the legacy enum to avoid DB error
            roleId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22';
        }

        // 3. Create Profile
        const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .upsert([{
                id: authData.user.id,
                email,
                full_name,
                ...profileData,
                role: dbRole,
                role_id: roleId
            }]);

        if (profileError) throw profileError;

        return { success: true };
    } catch (error: any) {
        console.error('Error creating employee:', error);
        return { success: false, error: error.message };
    }
}

export async function updateEmployee(id: string, employeeData: any) {
    const { password, ...profileData } = employeeData;
    
    try {
        // 1. Map Role and Role ID
        let dbRole = 'employee';
        let roleId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33';

        if (profileData.role === 'admin') {
            dbRole = 'admin';
            roleId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
        } else if (profileData.role === 'manager') {
            dbRole = 'employee';
            roleId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22';
        }

        const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .update({
                ...profileData,
                role: dbRole,
                role_id: roleId
            })
            .eq('id', id);

        if (profileError) throw profileError;

        // 2. Update Password if provided
        if (password && password.length >= 6) {
            const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(
                id,
                { password: password }
            );
            if (authError) throw authError;
        }

        return { success: true };
    } catch (error: any) {
        console.error('Error updating employee:', error);
        return { success: false, error: error.message };
    }
}

export async function deleteEmployee(id: string) {
    try {
        // 1. Delete from Auth (usando admin privileges)
        const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(id);
        if (authError) {
            console.error('Erro ao deletar do Auth (pode ser que o usuário não exista no Auth):', authError.message);
        }

        // 2. Delete from Profiles
        const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .delete()
            .eq('id', id);

        if (profileError) throw profileError;

        return { success: true };
    } catch (error: any) {
        console.error('Error deleting employee:', error);
        return { success: false, error: error.message };
    }
}

