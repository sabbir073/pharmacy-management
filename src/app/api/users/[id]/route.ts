import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, requireAuth } from '@/lib/auth-helpers';
import { updateUserSchema, changePasswordSchema } from '@/lib/validators';
import { findUserById, updateUser, changePassword } from '@/db/queries/users';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  try {
    const user = await findUserById(id);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    return NextResponse.json({ data: user });
  } catch (err) {
    console.error('Error fetching user:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  try {
    const body = await request.json();

    // Handle password change
    if (body.currentPassword && body.newPassword) {
      const parsed = changePasswordSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Validation failed' }, { status: 400 });
      }
      await changePassword(id, parsed.data.currentPassword, parsed.data.newPassword);
      return NextResponse.json({ message: 'Password changed successfully' });
    }

    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed' }, { status: 400 });
    }

    const user = await updateUser(id, parsed.data);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    return NextResponse.json({ data: user });
  } catch (err: any) {
    if (err.message === 'Current password is incorrect') {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error('Error updating user:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  // Prevent self-deactivation
  if (session!.user.id === id) {
    return NextResponse.json({ error: 'Cannot deactivate your own account' }, { status: 400 });
  }

  try {
    const user = await updateUser(id, { isActive: false });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    return NextResponse.json({ message: 'User deactivated' });
  } catch (err) {
    console.error('Error deactivating user:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
