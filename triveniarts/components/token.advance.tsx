"use client"

import { useEffect, useState } from "react"
import { Loader2, Mail, Phone } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/dialog"
import { Button } from "@/components/ui/button"
import {
  fetchTokenAdvancePreview,
  type CheckoutLineInput,
  type TokenAdvanceDisclosure,
} from "@/hooks/usecheckout"

function formatINR(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(paise / 100)
}

type TokenAdvanceDialogProps = {
  items: CheckoutLineInput[]
  open: boolean
  onClose: () => void
  /** Called once the customer confirms they understand and wants to proceed to payment. */
  onConfirm: () => void
  isProceeding?: boolean
}

export function TokenAdvanceDialog({
  items,
  open,
  onClose,
  onConfirm,
  isProceeding,
}: TokenAdvanceDialogProps) {
  const [preview, setPreview] = useState<{
    items: CheckoutLineInput[]
    disclosure: TokenAdvanceDisclosure | null
    error: string | null
  } | null>(null)
  const hasCurrentPreview = preview?.items === items
  const disclosure = hasCurrentPreview ? preview.disclosure : null
  const error = hasCurrentPreview ? preview.error : null
  const isLoading = open && items.length > 0 && !hasCurrentPreview

  useEffect(() => {
    if (!open || items.length === 0) return

    let cancelled = false
    fetchTokenAdvancePreview(items)
      .then((nextDisclosure) => {
        if (!cancelled) {
          setPreview({ items, disclosure: nextDisclosure, error: null })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setPreview({
            items,
            disclosure: null,
            error: err instanceof Error ? err.message : "Failed to load",
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [open, items])

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <div>
            <DialogDescription>Before you pay</DialogDescription>
            <DialogTitle>This is a token advance</DialogTitle>
          </div>
        </DialogHeader>

        <DialogBody>
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
              <Loader2 size={16} className="animate-spin" />
              Calculating your advance…
            </div>
          ) : error ? (
            <p className="border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          ) : disclosure ? (
            <div className="grid gap-6">
              <div className="border-gold/40 bg-gold/5 border p-4">
                <p className="text-xs leading-relaxed text-foreground">
                  The amount below is a <strong>token advance</strong> — it
                  secures your order with our artisan, but it is{" "}
                  <strong>not the final price</strong> of your piece. Once you
                  pay, you'll be connected directly with our artisan to discuss
                  the exact specifications, and the{" "}
                  <strong>
                    final price will be agreed between you and them
                  </strong>
                  . We'll request the remaining balance once your piece is
                  complete and packed — your order ships as soon as that balance
                  is paid. We're unable to offer cash on delivery.
                </p>
              </div>

              <div>
                <p className="text-xs tracking-wider text-muted-foreground uppercase">
                  Advance breakdown
                </p>
                <div className="mt-2 divide-y divide-border border border-border">
                  {disclosure.lines.map((line, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 text-sm"
                    >
                      <span className="text-muted-foreground">
                        Item {i + 1}
                      </span>
                      <span className="text-primary">
                        {formatINR(line.lineAdvance)}
                        <span className="ml-1 text-xs text-muted-foreground">
                          ({line.percentOfPrice.toFixed(1)}% of price)
                        </span>
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between bg-muted/40 p-3 text-sm font-semibold">
                    <span className="text-primary">Total token advance</span>
                    <span className="text-primary">
                      {formatINR(disclosure.totalAdvance)}
                    </span>
                  </div>
                </div>
              </div>

              {disclosure.artisan && (
                <div>
                  <p className="text-xs tracking-wider text-muted-foreground uppercase">
                    Your artisan contact
                  </p>
                  <div className="mt-2 border border-border p-4">
                    <p className="font-medium text-primary">
                      {disclosure.artisan.name}
                    </p>
                    <div className="mt-2 grid gap-1 text-sm text-muted-foreground">
                      <a
                        href={`tel:${disclosure.artisan.phone}`}
                        className="flex items-center gap-2 hover:text-primary"
                      >
                        <Phone size={14} /> {disclosure.artisan.phone}
                      </a>
                      <a
                        href={`mailto:${disclosure.artisan.email}`}
                        className="flex items-center gap-2 hover:text-primary"
                      >
                        <Mail size={14} /> {disclosure.artisan.email}
                      </a>
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">
                      We'll also send these details to your email once your
                      advance is confirmed.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </DialogBody>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            className="text-xs tracking-widest uppercase"
          >
            Cancel
          </Button>
          <Button
            variant="default"
            onClick={onConfirm}
            disabled={
              isLoading || Boolean(error) || !disclosure || isProceeding
            }
            className="text-xs tracking-widest uppercase"
          >
            {isProceeding ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Processing…
              </>
            ) : disclosure ? (
              `Pay ${formatINR(disclosure.totalAdvance)} advance`
            ) : (
              "Continue"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
