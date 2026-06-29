"use client"

import * as React from "react"
import {
  FolderOpen, Folder, Upload, FileText, FileSpreadsheet, FileImage,
  Star, Share2, MoreHorizontal, Trash2, Download, HardDrive,
  Files, Clock, UploadCloud, FileCode,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { StatCard } from "@/components/ui/stat-card"
import { EmptyState } from "@/components/ui/empty-state"
import { DataTable, type Column } from "@/components/crm/data-table"
import { formatRelative, initials, colorFromString } from "@/lib/format"
import { cn } from "@/lib/utils"

type FileType = "PDF" | "DOCX" | "XLSX" | "PPTX" | "PNG" | "JPG" | "TXT" | "ZIP" | "MD"

interface DocFile {
  id: string
  name: string
  type: FileType
  size: number // bytes
  owner: string
  modifiedAt: string
  tags: string[]
  folder: string
  shared: boolean
  starred: boolean
}

interface FolderDef {
  id: string
  name: string
  icon: typeof Folder
  color: string
  gradient: string
}

const FOLDERS: FolderDef[] = [
  { id: "contracts", name: "Contracts", icon: FileText, color: "text-rose-500", gradient: "from-rose-500/20 to-rose-500/5" },
  { id: "invoices", name: "Invoices", icon: FileSpreadsheet, color: "text-emerald-500", gradient: "from-emerald-500/20 to-emerald-500/5" },
  { id: "proposals", name: "Proposals", icon: FileText, color: "text-amber-500", gradient: "from-amber-500/20 to-amber-500/5" },
  { id: "agreements", name: "Agreements", icon: FileCode, color: "text-violet-500", gradient: "from-violet-500/20 to-violet-500/5" },
  { id: "customer-docs", name: "Customer Docs", icon: FileImage, color: "text-teal-500", gradient: "from-teal-500/20 to-teal-500/5" },
  { id: "marketing", name: "Marketing Assets", icon: Files, color: "text-fuchsia-500", gradient: "from-fuchsia-500/20 to-fuchsia-500/5" },
]

const OWNERS = ["Sarah Chen", "Marcus Reed", "Priya Patel", "Diego Torres", "Aiko Tanaka"]

const MOCK_FILES: DocFile[] = [
  { id: "f1", name: "Enterprise MSA - Nexus Technologies.pdf", type: "PDF", size: 2_480_000, owner: "Sarah Chen", modifiedAt: isoFromDays(0), tags: ["legal", "enterprise"], folder: "contracts", shared: true, starred: true },
  { id: "f2", name: "SaaS Agreement - Apex Industries.pdf", type: "PDF", size: 1_920_000, owner: "Marcus Reed", modifiedAt: isoFromDays(1), tags: ["renewal"], folder: "contracts", shared: false, starred: false },
  { id: "f3", name: "Reseller Contract - Vertex.docx", type: "DOCX", size: 845_000, owner: "Priya Patel", modifiedAt: isoFromDays(2), tags: ["reseller"], folder: "contracts", shared: true, starred: false },
  { id: "f4", name: "Invoice 2024-1001.pdf", type: "PDF", size: 320_000, owner: "Aiko Tanaka", modifiedAt: isoFromDays(0), tags: ["paid"], folder: "invoices", shared: false, starred: false },
  { id: "f5", name: "Invoice 2024-1002.pdf", type: "PDF", size: 312_000, owner: "Aiko Tanaka", modifiedAt: isoFromDays(3), tags: ["overdue"], folder: "invoices", shared: false, starred: false },
  { id: "f6", name: "Revenue Tracker Q4.xlsx", type: "XLSX", size: 1_240_000, owner: "Sarah Chen", modifiedAt: isoFromDays(1), tags: ["finance", "q4"], folder: "invoices", shared: true, starred: true },
  { id: "f7", name: "Proposal - Quantum Labs v3.pdf", type: "PDF", size: 4_580_000, owner: "Diego Torres", modifiedAt: isoFromDays(0), tags: ["draft"], folder: "proposals", shared: true, starred: true },
  { id: "f8", name: "Proposal - Meridian Corp.docx", type: "DOCX", size: 980_000, owner: "Marcus Reed", modifiedAt: isoFromDays(2), tags: ["sent"], folder: "proposals", shared: false, starred: false },
  { id: "f9", name: "Pricing Proposal Template.pptx", type: "PPTX", size: 3_200_000, owner: "Priya Patel", modifiedAt: isoFromDays(7), tags: ["template"], folder: "proposals", shared: true, starred: false },
  { id: "f10", name: "NDA - Horizon Systems.pdf", type: "PDF", size: 412_000, owner: "Sarah Chen", modifiedAt: isoFromDays(5), tags: ["signed"], folder: "agreements", shared: false, starred: false },
  { id: "f11", name: "DPA - Stellar Dynamics.docx", type: "DOCX", size: 624_000, owner: "Marcus Reed", modifiedAt: isoFromDays(4), tags: ["legal"], folder: "agreements", shared: true, starred: false },
  { id: "f12", name: "Customer Profile - Cobalt Mfg.pdf", type: "PDF", size: 720_000, owner: "Aiko Tanaka", modifiedAt: isoFromDays(1), tags: ["profile"], folder: "customer-docs", shared: false, starred: false },
  { id: "f13", name: "Onboarding Photo - Beacon.jpg", type: "JPG", size: 2_140_000, owner: "Diego Torres", modifiedAt: isoFromDays(6), tags: ["onboarding"], folder: "customer-docs", shared: true, starred: false },
  { id: "f14", name: "Site Visit - Atlas.png", type: "PNG", size: 5_320_000, owner: "Priya Patel", modifiedAt: isoFromDays(8), tags: ["visit"], folder: "customer-docs", shared: false, starred: false },
  { id: "f15", name: "Q4 Campaign Brief.pdf", type: "PDF", size: 1_120_000, owner: "Sarah Chen", modifiedAt: isoFromDays(0), tags: ["campaign", "q4"], folder: "marketing", shared: true, starred: true },
  { id: "f16", name: "Brand Guidelines 2024.pdf", type: "PDF", size: 8_900_000, owner: "Aiko Tanaka", modifiedAt: isoFromDays(14), tags: ["brand"], folder: "marketing", shared: true, starred: false },
  { id: "f17", name: "Product Launch Deck.pptx", type: "PPTX", size: 6_540_000, owner: "Diego Torres", modifiedAt: isoFromDays(3), tags: ["launch"], folder: "marketing", shared: true, starred: false },
  { id: "f18", name: "Webinar Recording Notes.md", type: "MD", size: 42_000, owner: "Marcus Reed", modifiedAt: isoFromDays(2), tags: ["webinar"], folder: "marketing", shared: false, starred: false },
  { id: "f19", name: "Renewal Forecast.xlsx", type: "XLSX", size: 1_820_000, owner: "Sarah Chen", modifiedAt: isoFromDays(1), tags: ["renewal", "forecast"], folder: "invoices", shared: true, starred: false },
  { id: "f20", name: "Compliance Bundle.zip", type: "ZIP", size: 12_400_000, owner: "Priya Patel", modifiedAt: isoFromDays(9), tags: ["compliance"], folder: "agreements", shared: false, starred: false },
]

function isoFromDays(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 86400000).toISOString()
}

function fileTypeMeta(type: FileType) {
  switch (type) {
    case "PDF": return { icon: FileText, color: "text-rose-500", bg: "bg-rose-500/10", label: "PDF" }
    case "DOCX": return { icon: FileText, color: "text-violet-500", bg: "bg-violet-500/10", label: "DOCX" }
    case "XLSX": return { icon: FileSpreadsheet, color: "text-emerald-500", bg: "bg-emerald-500/10", label: "XLSX" }
    case "PPTX": return { icon: FileText, color: "text-amber-500", bg: "bg-amber-500/10", label: "PPTX" }
    case "PNG": return { icon: FileImage, color: "text-teal-500", bg: "bg-teal-500/10", label: "PNG" }
    case "JPG": return { icon: FileImage, color: "text-teal-500", bg: "bg-teal-500/10", label: "JPG" }
    case "ZIP": return { icon: FileCode, color: "text-fuchsia-500", bg: "bg-fuchsia-500/10", label: "ZIP" }
    case "MD": return { icon: FileCode, color: "text-amber-500", bg: "bg-amber-500/10", label: "MD" }
    case "TXT":
    default: return { icon: FileText, color: "text-muted-foreground", bg: "bg-muted", label: "TXT" }
  }
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

export function DocumentsModule() {
  const [files, setFiles] = React.useState<DocFile[]>([])
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")
  const [activeFolder, setActiveFolder] = React.useState<string | null>(null)
  const [uploadOpen, setUploadOpen] = React.useState(false)

  React.useEffect(() => {
    // Mock async load
    const t = setTimeout(() => {
      setFiles(MOCK_FILES)
      setLoading(false)
    }, 400)
    return () => clearTimeout(t)
  }, [])

  const folderFiles = React.useMemo(
    () => (activeFolder ? files.filter((f) => f.folder === activeFolder) : files),
    [files, activeFolder],
  )

  const filtered = React.useMemo(() => {
    if (!search.trim()) return folderFiles
    const q = search.toLowerCase()
    return folderFiles.filter((f) =>
      f.name.toLowerCase().includes(q) ||
      f.owner.toLowerCase().includes(q) ||
      f.tags.some((t) => t.toLowerCase().includes(q)) ||
      f.type.toLowerCase().includes(q),
    )
  }, [folderFiles, search])

  const stats = React.useMemo(() => {
    const total = files.length
    const totalBytes = files.reduce((s, f) => s + f.size, 0)
    const storageGB = totalBytes / (1024 * 1024 * 1024)
    const shared = files.filter((f) => f.shared).length
    const recent = files.filter((f) => Date.now() - new Date(f.modifiedAt).getTime() < 3 * 86400000).length
    return { total, storageGB, shared, recent }
  }, [files])

  const toggleStar = (id: string) => {
    setFiles((fs) => fs.map((f) => (f.id === id ? { ...f, starred: !f.starred } : f)))
    toast.success("Updated")
  }

  const toggleShare = (id: string) => {
    setFiles((fs) => fs.map((f) => (f.id === id ? { ...f, shared: !f.shared } : f)))
    toast.success("Sharing updated")
  }

  const deleteFile = (id: string) => {
    setFiles((fs) => fs.filter((f) => f.id !== id))
    toast.success("File deleted")
  }

  const addFile = (file: { name: string; type: FileType; folder: string; owner: string }) => {
    const newFile: DocFile = {
      id: `f${Date.now()}`,
      name: file.name,
      type: file.type,
      size: Math.floor(Math.random() * 4_000_000) + 100_000,
      owner: file.owner,
      modifiedAt: new Date().toISOString(),
      tags: [],
      folder: file.folder,
      shared: false,
      starred: false,
    }
    setFiles((fs) => [newFile, ...fs])
    toast.success("File uploaded (mock)")
  }

  const tableColumns: Column<DocFile>[] = [
    {
      key: "name", header: "Name", sortable: true, sortValue: (r) => r.name,
      cell: (r) => {
        const meta = fileTypeMeta(r.type)
        const Icon = meta.icon
        return (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", meta.bg)}>
              <Icon className={cn("h-4 w-4", meta.color)} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate flex items-center gap-1.5">
                {r.name}
                {r.starred && <Star className="h-3 w-3 fill-amber-400 text-amber-400" />}
              </p>
              <p className="text-[10px] text-muted-foreground">{meta.label} · {formatSize(r.size)}</p>
            </div>
          </div>
        )
      },
    },
    {
      key: "owner", header: "Owner", sortable: true, sortValue: (r) => r.owner,
      cell: (r) => (
        <div className="flex items-center gap-2">
          <span className={cn("flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-semibold", colorFromString(r.owner))}>
            {initials(r.owner)}
          </span>
          <span className="text-xs truncate">{r.owner}</span>
        </div>
      ),
    },
    {
      key: "tags", header: "Tags",
      cell: (r) => (
        <div className="flex flex-wrap gap-1 max-w-[180px]">
          {r.tags.length === 0 ? <span className="text-xs text-muted-foreground">—</span> :
            r.tags.slice(0, 2).map((t) => <Badge key={t} variant="secondary" className="text-[9px] py-0 px-1.5">{t}</Badge>)}
          {r.tags.length > 2 && <span className="text-[10px] text-muted-foreground">+{r.tags.length - 2}</span>}
        </div>
      ),
    },
    {
      key: "shared", header: "Shared",
      cell: (r) => r.shared ? (
        <Badge variant="outline" className="text-[10px] gap-0.5 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
          <Share2 className="h-2.5 w-2.5" /> Shared
        </Badge>
      ) : <span className="text-xs text-muted-foreground">Private</span>,
    },
    {
      key: "modified", header: "Modified", sortable: true, sortValue: (r) => r.modifiedAt,
      cell: (r) => <span className="text-xs text-muted-foreground">{formatRelative(r.modifiedAt)}</span>,
    },
  ]

  const breadcrumb = [
    { label: "Documents", onClick: () => setActiveFolder(null) },
    ...(activeFolder ? [{ label: FOLDERS.find((f) => f.id === activeFolder)?.name || activeFolder }] : []),
  ]

  return (
    <ModuleContainer>
      <PageHeader
        title="Documents"
        description="Centralized file repository for your team"
        icon={FolderOpen}
        breadcrumb={breadcrumb}
        actions={
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setUploadOpen(true)}>
            <Upload className="h-4 w-4" /> Upload
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Files" value={stats.total} icon={Files} subtitle="Across all folders" gradient="brand" delay={0} />
        <StatCard title="Storage Used" value={`${stats.storageGB.toFixed(2)} GB`} icon={HardDrive} subtitle="of 50 GB quota" gradient="amber" delay={0.05} />
        <StatCard title="Shared" value={stats.shared} icon={Share2} subtitle="Shared with team" gradient="teal" delay={0.1} />
        <StatCard title="Recent" value={stats.recent} icon={Clock} subtitle="Modified in 3 days" gradient="violet" delay={0.15} />
      </div>

      {/* Folder grid */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground mb-2.5">Folders</h2>
        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {FOLDERS.map((folder, i) => {
              const count = files.filter((f) => f.folder === folder.id).length
              const isActive = activeFolder === folder.id
              const Icon = folder.icon
              return (
                <motion.button
                  key={folder.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => setActiveFolder(isActive ? null : folder.id)}
                  className={cn(
                    "group relative overflow-hidden rounded-xl border border-border/60 bg-card p-4 text-left transition-all hover:shadow-md hover:-translate-y-0.5 hover:border-primary/30",
                    isActive && "ring-2 ring-primary/40 border-primary/40",
                  )}
                >
                  <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50", folder.gradient)} />
                  <div className="relative">
                    <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg bg-background/60 backdrop-blur-sm border border-border/50", folder.color)}>
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <p className="mt-2 text-xs font-semibold truncate">{folder.name}</p>
                    <p className="text-[10px] text-muted-foreground">{count} {count === 1 ? "file" : "files"}</p>
                  </div>
                </motion.button>
              )
            })}
          </div>
        )}
      </div>

      {/* Search + file table */}
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No files found"
          description="Try a different folder or upload a new file."
          action={<Button size="sm" className="gradient-brand text-white" onClick={() => setUploadOpen(true)}><Upload className="h-4 w-4 mr-1.5" /> Upload</Button>}
        />
      ) : (
        <DataTable
          columns={tableColumns}
          data={filtered}
          searchKeys={["name", "owner"]}
          searchPlaceholder="Search files…"
          pageSize={10}
          rowActions={(file) => (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7"><MoreHorizontal className="h-4 w-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => toggleStar(file.id)}>
                  <Star className="h-3.5 w-3.5 mr-2" /> {file.starred ? "Unstar" : "Star"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toggleShare(file.id)}>
                  <Share2 className="h-3.5 w-3.5 mr-2" /> {file.shared ? "Make private" : "Share"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.success(`Downloading ${file.name}… (mock)`)}>
                  <Download className="h-3.5 w-3.5 mr-2" /> Download
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-rose-600" onClick={() => deleteFile(file.id)}>
                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        />
      )}

      <UploadDialog open={uploadOpen} onOpenChange={setUploadOpen} onUpload={addFile} />
    </ModuleContainer>
  )
}

function UploadDialog({
  open, onOpenChange, onUpload,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onUpload: (file: { name: string; type: FileType; folder: string; owner: string }) => void
}) {
  const [name, setName] = React.useState("")
  const [type, setType] = React.useState<FileType>("PDF")
  const [folder, setFolder] = React.useState("contracts")
  const [owner, setOwner] = React.useState(OWNERS[0])
  const [dragActive, setDragActive] = React.useState(false)

  const submit = () => {
    if (!name.trim()) {
      toast.error("File name is required")
      return
    }
    onUpload({ name: name.trim(), type, folder, owner })
    setName("")
    setType("PDF")
    setFolder("contracts")
    setOwner(OWNERS[0])
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload File</DialogTitle>
          <DialogDescription>Add a new document to your repository (mock upload)</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragActive(false)
              const f = e.dataTransfer.files?.[0]
              if (f) {
                setName(f.name)
                const ext = f.name.split(".").pop()?.toUpperCase()
                if (ext && ["PDF", "DOCX", "XLSX", "PPTX", "PNG", "JPG", "TXT", "ZIP", "MD"].includes(ext)) {
                  setType(ext as FileType)
                }
                toast.success(`File "${f.name}" ready (mock)`)
              }
            }}
            className={cn(
              "rounded-xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer",
              dragActive ? "border-primary bg-primary/5" : "border-border/70 hover:border-primary/50 hover:bg-muted/40",
            )}
            onClick={() => toast.info("File picker is mocked — type the name below")}
          >
            <div className={cn("mx-auto flex h-12 w-12 items-center justify-center rounded-xl", dragActive ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="mt-2 text-sm font-medium">{dragActive ? "Drop to upload" : "Drag & drop a file here"}</p>
            <p className="text-xs text-muted-foreground">or click to browse (mock)</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">File Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contract - Acme Inc.pdf" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as FileType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(["PDF", "DOCX", "XLSX", "PPTX", "PNG", "JPG", "TXT", "ZIP", "MD"] as FileType[]).map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Folder</Label>
              <Select value={folder} onValueChange={setFolder}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FOLDERS.map((f) => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Owner</Label>
            <Select value={owner} onValueChange={setOwner}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {OWNERS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} className="gradient-brand text-white">
            <Upload className="h-4 w-4 mr-1.5" /> Upload File
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
