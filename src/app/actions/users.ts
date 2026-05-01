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

        // 2. Create Profile
        const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .upsert([{
                id: authData.user.id,
                email,
                full_name,
                ...profileData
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
        // 1. Update Profile Data
        const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .update(profileData)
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

