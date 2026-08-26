import { handleApiError } from "@/app/lib/apiError"
import { requireUserId } from "@/app/lib/auth/helpers"
import { invalidateAddressCache } from "@/app/lib/cache/address.cache"
import {
  deleteAddress,
  updateAddress,
} from "@/app/lib/db/actions/address.actions"
import { NextRequest, NextResponse } from "next/server"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ addressId: string }> }
) {
  try {
    const userId = await requireUserId()
    const { addressId } = await params
    const body = await request.json()

    const address = await updateAddress(userId, addressId, body)
    await invalidateAddressCache(userId)

    return NextResponse.json(address)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ addressId: string }> }
) {
  try {
    const userId = await requireUserId()
    const { addressId } = await params

    await deleteAddress(userId, addressId)
    await invalidateAddressCache(userId)

    return NextResponse.json({ success: true })
  } catch (error) {
    return handleApiError(error)
  }
}
