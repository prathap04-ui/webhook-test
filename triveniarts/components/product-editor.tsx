"use client"

import { ImagePlus, Loader2, X } from "lucide-react"
import { useState } from "react"
import { z } from "zod"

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
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import {
  useAdminProduct,
  createProductRequest,
  updateProductRequest,
  uploadProductImages,
  type ProductFormPayload,
} from "@/hooks/use-admin-products"

const MAX_IMAGES = 4

// Client-side mirror of createProductSchema — kept intentionally close to
// the server schema in @/schemas/product.schema.ts so validation errors
// match what the API would reject, but declared locally to avoid pulling
// the full Prisma-typed schema (with id/timestamps) into a client bundle.
const productFormSchema = z.object({
  slug: z
    .string()
    .min(1, "Slug is required")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and hyphens only"
    ),
  name: z.string().min(1, "Title is required").max(200),
  detail: z.string().min(1, "Short tagline is required").max(300),
  description: z.string().min(1, "Description is required"),
  price: z.coerce.number().int().nonnegative("Price must be 0 or more"),
  oldPrice: z.coerce.number().int().nonnegative().optional().nullable(),
  tag: z.string().min(1, "Tag is required").max(50),
  sku: z.string().min(1, "SKU is required").max(64),
  materialType: z.string().min(1, "Material type is required").max(100),
  heightInches: z.coerce.number().positive("Height must be greater than 0"),
  weightKg: z.coerce.number().positive("Weight must be greater than 0"),
  images: z.array(z.string()).min(1, "At least one image is required"),
  hsnCode: z
    .string()
    .min(4, "HSN code must be at least 4 digits")
    .max(8)
    .regex(/^[0-9]+$/, "HSN code must be numeric"),
  gstRate: z.coerce
    .number()
    .nonnegative("GST rate must be 0 or more")
    .max(100, "GST rate can't exceed 100%"),
})

type FormErrors = Partial<
  Record<keyof z.infer<typeof productFormSchema>, string>
>

const emptyForm: ProductFormPayload = {
  slug: "",
  name: "",
  detail: "",
  description: "",
  price: 0,
  oldPrice: null,
  tag: "",
  sku: "",
  materialType: "",
  heightInches: 0,
  weightKg: 0,
  images: [],
  hsnCode: "",
  gstRate: 5,
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

type ProductEditorProps = {
  /** Pass a product id to edit an existing product; omit to create a new one. */
  productId?: string
  onClose: () => void
  /** Called after a successful save, with the created/updated product. */
  onSaved?: (product: unknown) => void
}

export function ProductEditor({
  productId,
  onClose,
  onSaved,
}: ProductEditorProps) {
  const isEditMode = Boolean(productId)
  const { data: existingProduct, isLoading: isLoadingProduct } =
    useAdminProduct(productId ?? null)

  const [form, setForm] = useState<ProductFormPayload>(() => {
    if (!existingProduct) {
      return emptyForm
    }

    return {
      slug: existingProduct.slug,
      name: existingProduct.name,
      detail: existingProduct.detail,
      description: existingProduct.description,
      price: existingProduct.price,
      oldPrice: existingProduct.oldPrice ?? null,
      tag: existingProduct.tag,
      sku: existingProduct.sku,
      materialType: existingProduct.materialType,
      heightInches: Number(existingProduct.heightInches),
      weightKg: Number(existingProduct.weightKg),
      images: existingProduct.images,
      hsnCode: existingProduct.hsnCode,
      gstRate: Number(existingProduct.gstRate),
    }
  })

  const [slugTouched, setSlugTouched] = useState(() => !!existingProduct)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  function updateField<K extends keyof ProductFormPayload>(
    key: K,
    value: ProductFormPayload[K]
  ) {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
    setSaved(false)
  }

  function handleNameChange(value: string) {
    updateField("name", value)
    if (!slugTouched) {
      updateField("slug", slugify(value))
    }
  }

  async function handleFilesSelected(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(event.target.files ?? []).slice(
      0,
      MAX_IMAGES - form.images.length
    )
    event.target.value = "" // allow re-selecting the same file later

    if (files.length === 0) return

    setIsUploading(true)
    setSaveError(null)
    try {
      const urls = await uploadProductImages(files)
      updateField("images", [...form.images, ...urls])
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Image upload failed")
    } finally {
      setIsUploading(false)
    }
  }

  function removeImage(index: number) {
    updateField(
      "images",
      form.images.filter((_, i) => i !== index)
    )
  }

  async function handleSave() {
    const result = productFormSchema.safeParse(form)
    if (!result.success) {
      const nextErrors: FormErrors = {}
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof FormErrors
        nextErrors[key] = issue.message
      }
      setErrors(nextErrors)
      return
    }
    if (form.oldPrice != null && form.oldPrice < form.price) {
      setErrors((current) => ({
        ...current,
        oldPrice: "Old price must be \u2265 price",
      }))
      return
    }

    setIsSaving(true)
    setSaveError(null)
    try {
      const product =
        isEditMode && productId
          ? await updateProductRequest(productId, form)
          : await createProductRequest(form)

      setSaved(true)
      onSaved?.(product)
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to save product"
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <div>
            <DialogDescription>Product editor</DialogDescription>
            <DialogTitle>
              {isEditMode ? "Edit piece" : "Add a new piece"}
            </DialogTitle>
          </div>
        </DialogHeader>

        {isEditMode && isLoadingProduct ? (
          <div className="flex flex-1 items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
            <Loader2 size={16} className="animate-spin" />
            Loading product…
          </div>
        ) : (
          <>
            <DialogBody>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="name">Product title</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Saraswati Veena"
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name && <FieldError message={errors.name} />}
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="slug">
                    URL slug
                    {!slugTouched && (
                      <span className="ml-2 text-muted-foreground/70 normal-case">
                        (auto-generated — click to edit)
                      </span>
                    )}
                  </Label>
                  <Input
                    id="slug"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true)
                      updateField("slug", e.target.value)
                    }}
                    placeholder="saraswati-veena-14in"
                    aria-invalid={Boolean(errors.slug)}
                  />
                  {errors.slug && <FieldError message={errors.slug} />}
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="detail">Short tagline</Label>
                  <Input
                    id="detail"
                    value={form.detail}
                    onChange={(e) => updateField("detail", e.target.value)}
                    placeholder="Handcrafted dancing Saraswati, temple finish"
                    aria-invalid={Boolean(errors.detail)}
                  />
                  {errors.detail && <FieldError message={errors.detail} />}
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="description">Product description</Label>
                  <Textarea
                    id="description"
                    rows={4}
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="Add the story, craftsmanship, materials, and intended use..."
                    aria-invalid={Boolean(errors.description)}
                  />
                  {errors.description && (
                    <FieldError message={errors.description} />
                  )}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="price">Price (paise)</Label>
                  <Input
                    id="price"
                    type="number"
                    min={0}
                    value={form.price || ""}
                    onChange={(e) =>
                      updateField("price", Number(e.target.value))
                    }
                    placeholder="1850000"
                    aria-invalid={Boolean(errors.price)}
                  />
                  {errors.price && <FieldError message={errors.price} />}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="oldPrice">Old price (paise, optional)</Label>
                  <Input
                    id="oldPrice"
                    type="number"
                    min={0}
                    value={form.oldPrice ?? ""}
                    onChange={(e) =>
                      updateField(
                        "oldPrice",
                        e.target.value ? Number(e.target.value) : null
                      )
                    }
                    placeholder="2100000"
                    aria-invalid={Boolean(errors.oldPrice)}
                  />
                  {errors.oldPrice && <FieldError message={errors.oldPrice} />}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="tag">Tag</Label>
                  <Input
                    id="tag"
                    value={form.tag}
                    onChange={(e) => updateField("tag", e.target.value)}
                    placeholder="Bestseller"
                    aria-invalid={Boolean(errors.tag)}
                  />
                  {errors.tag && <FieldError message={errors.tag} />}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="sku">SKU</Label>
                  <Input
                    id="sku"
                    value={form.sku}
                    onChange={(e) => updateField("sku", e.target.value)}
                    placeholder="SAR-14-BR"
                    aria-invalid={Boolean(errors.sku)}
                  />
                  {errors.sku && <FieldError message={errors.sku} />}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="materialType">Material type</Label>
                  <Input
                    id="materialType"
                    value={form.materialType}
                    onChange={(e) =>
                      updateField("materialType", e.target.value)
                    }
                    placeholder="e.g. Panchaloha bronze"
                    aria-invalid={Boolean(errors.materialType)}
                  />
                  {errors.materialType && (
                    <FieldError message={errors.materialType} />
                  )}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="hsnCode">HSN code</Label>
                  <Input
                    id="hsnCode"
                    inputMode="numeric"
                    value={form.hsnCode}
                    onChange={(e) => updateField("hsnCode", e.target.value)}
                    placeholder="e.g. 830629 or 970300"
                    aria-invalid={Boolean(errors.hsnCode)}
                  />
                  {errors.hsnCode ? (
                    <FieldError message={errors.hsnCode} />
                  ) : (
                    <p className="mt-1 text-xs text-muted-foreground/70 normal-case">
                      9703 = original sculptures, 8306 = statuettes/ornaments of
                      base metal. Confirm with your CA per piece.
                    </p>
                  )}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="gstRate">GST rate (%)</Label>
                  <Input
                    id="gstRate"
                    type="number"
                    step="0.01"
                    min={0}
                    max={100}
                    value={form.gstRate}
                    onChange={(e) =>
                      updateField("gstRate", Number(e.target.value))
                    }
                    placeholder="5"
                    aria-invalid={Boolean(errors.gstRate)}
                  />
                  {errors.gstRate && <FieldError message={errors.gstRate} />}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="heightInches">Height (inches)</Label>
                  <Input
                    id="heightInches"
                    type="number"
                    step="0.1"
                    min={0}
                    value={form.heightInches || ""}
                    onChange={(e) =>
                      updateField("heightInches", Number(e.target.value))
                    }
                    placeholder="14"
                    aria-invalid={Boolean(errors.heightInches)}
                  />
                  {errors.heightInches && (
                    <FieldError message={errors.heightInches} />
                  )}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="weightKg">Weight (kg)</Label>
                  <Input
                    id="weightKg"
                    type="number"
                    step="0.1"
                    min={0}
                    value={form.weightKg || ""}
                    onChange={(e) =>
                      updateField("weightKg", Number(e.target.value))
                    }
                    placeholder="2.4"
                    aria-invalid={Boolean(errors.weightKg)}
                  />
                  {errors.weightKg && <FieldError message={errors.weightKg} />}
                </div>

                <div className="sm:col-span-2">
                  <Label>Product images · up to {MAX_IMAGES}</Label>
                  <div className="mt-2 grid grid-cols-4 gap-3">
                    {form.images.map((image, index) => (
                      <div
                        key={image}
                        className="relative aspect-square overflow-hidden border border-border"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={image}
                          alt={`Product view ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          aria-label={`Remove image ${index + 1}`}
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 bg-primary p-1 text-primary-foreground transition-opacity hover:opacity-80"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                    {form.images.length < MAX_IMAGES && (
                      <label
                        className={cn(
                          "border-gold text-gold grid aspect-square cursor-pointer place-items-center border border-dashed",
                          isUploading && "pointer-events-none opacity-60"
                        )}
                      >
                        {isUploading ? (
                          <Loader2 size={22} className="animate-spin" />
                        ) : (
                          <ImagePlus size={22} />
                        )}
                        <span className="sr-only">Upload product images</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          multiple
                          className="sr-only"
                          onChange={handleFilesSelected}
                          disabled={isUploading}
                        />
                      </label>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Select up to four product views at once. JPEG, PNG, WebP, or
                    AVIF — 5MB max each.
                  </p>
                  {errors.images && <FieldError message={errors.images} />}
                </div>
              </div>

              {saveError && (
                <p className="mt-4 border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
                  {saveError}
                </p>
              )}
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
                onClick={handleSave}
                disabled={isSaving || isUploading}
                className="text-xs tracking-widest uppercase"
              >
                {isSaving ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Saving…
                  </>
                ) : saved ? (
                  "Saved"
                ) : isEditMode ? (
                  "Save changes"
                ) : (
                  "Save product"
                )}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function FieldError({ message }: { message: string }) {
  return <p className="mt-1 text-xs text-destructive normal-case">{message}</p>
}
