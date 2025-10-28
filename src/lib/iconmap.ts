import { mdiAttachment, mdiCheckCircle, mdiEmailNewsletter, mdiFormatBold, mdiFormatItalic, mdiFormatStrikethroughVariant, mdiInformation, mdiTrashCan, mdiHelpCircle, mdiEmailFastOutline, mdiHelpCircleOutline, mdiWhatsapp, mdiArrowTopRight } from '@mdi/js'
import MdiIcon from '@/components/Widget/MdiIcon.vue'
import {
  ChevronDown,
  ChevronUp,
  UserRound,
  Upload,
  FileText,
  Calendar,
  UserPlus,
  Mail,
  User,
  Users,
  MessageSquare,
  Briefcase,
  Box,
  MessageCircle,
  StickyNote,
  List,
  ArrowLeft,
  CloudUpload,
  Download,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Plus,
  Search,
  ChevronRight,
  ChevronLeft,
  EllipsisVertical,
  Edit,
  Trash,
  X,
  History,
  CircleHelp,
  ChartLine,
  CircleAlert,
  CircleCheckBig,
  Clock,
  TriangleAlert,
  LockKeyhole,
  Funnel,
  Eye,
  SmilePlus,
  Send,
  CircleCheck,
  Languages,
  SquareArrowOutUpRight,
  Save,
  RefreshCcw,
  Check,
  PencilLine,
  ListFilter,
  File,
  FilePlus,
  Book,
  BookOpen,
  ArrowRight,
  CircleDot,
  EyeOff,
  LogOut,
  Clock4,
  Copy,
  PanelTopOpen,
  CornerDownRight,
  CircleX,
  LoaderCircle,
} from 'lucide-vue-next'

import b2bpharmacy from '@/public/icons/pharmacy.svg?component'
import b2cpharmacy from '@/public/icons/pharmacy.svg?component'
import b2cuser from '@/public/icons/b2cuser.svg?component'
import b2bdistributor from '@/public/icons/supplier.svg?component'
import whatsappSvg from '@/public/icons/wa.svg?component'
import generalnewsletter from '@/public/icons/general-newsletter.svg?component'
import savedfilter from '@/public/icons/saved-filter.svg?component'
import exporthistory from '@/public/icons/export-history.svg?component'
import campaign from '@/public/icons/campaign.svg?component'
import file from '@/public/icons/file.svg?component'
import list from '@/public/icons/list.svg?component'
import message from '@/public/icons/message.svg?component'
import envelope from '@/public/icons/envelope.svg?component'
import book from '@/public/icons/book.svg?component'
import community from '@/public/icons/community.svg?component'
import b2c from '@/public/icons/b2c.svg?component'
import b2b2 from '@/public/icons/b2b2.svg?component'
import write from '@/public/icons/write.svg?component'
import trash from '@/public/icons/trash.svg?component'
import menu from '@/public/icons/menu.svg?component'
import comm from '@/public/icons/comm.svg?component'
import en from '@/public/icons/en.svg?component'
import de from '@/public/icons/de.svg?component'
import fr from '@/public/icons/fr.svg?component'
import trashWhite from '@/public/icons/trash-white.svg?component'
import trashPrimary from '@/public/icons/trash-primary.svg?component'

import type { Component } from 'vue'
import { QuestionMarkCircleIcon } from '@heroicons/vue/24/outline'

type IconSource = {
  type: 'component'
  component: Component
} | {
  type: 'img'
  src: string
} | { type: 'svg'; src: Component }

export const iconMap: Record<string, IconSource> = {
  chevrondown: { type: 'component', component: ChevronDown },
  chevronup: { type: 'component', component: ChevronUp },
  userround: { type: 'component', component: UserRound },
  upload: { type: 'component', component: Upload },
  filetext: { type: 'component', component: FileText },
  calendar: { type: 'component', component: Calendar },
  userplus: { type: 'component', component: UserPlus },
  email: { type: 'component', component: Mail },
  user: { type: 'component', component: User },
  users: { type: 'component', component: Users },
  whatsapp: { type: 'component', component: MessageSquare },
  briefcase: { type: 'component', component: Briefcase },
  box: { type: 'component', component: Box },
  messageCircle: { type: 'component', component: MessageCircle },
  stickynote: { type: 'component', component: StickyNote },
  list: { type: 'component', component: List },
  arrowleft: { type: 'component', component: ArrowLeft },
  arrowright: { type: 'component', component: ArrowRight },
  cloudUpload: { type: 'component', component: CloudUpload },
  download: { type: 'component', component: Download },
  arrowupdown: { type: 'component', component: ArrowUpDown },
  arrowup: { type: 'component', component: ArrowUp },
  arrowdown: { type: 'component', component: ArrowDown },
  plus: { type: 'component', component: Plus },
  search: { type: 'component', component: Search },
  chevronright: { type: 'component', component: ChevronRight },
  chevronleft: { type: 'component', component: ChevronLeft },
  elipsisvertical: { type: 'component', component: EllipsisVertical },
  trash: { type: 'component', component: trash },
  edit: { type: 'component', component: Edit },
  x: { type: 'component', component: X },
  history: { type: 'component', component: History },
  circlehelp: { type: 'component', component: CircleHelp },
  chartline: { type: 'component', component: ChartLine },
  circlealert: { type: 'component', component: CircleAlert },
  circlecheckbig: { type: 'component', component: CircleCheckBig },
  circlecheck: { type: 'component', component: CircleCheck },
  clock: { type: 'component', component: Clock },
  trianglealert: { type: 'component', component: TriangleAlert },
  lockkeyhole: { type: 'component', component: LockKeyhole },
  funnel: { type: 'component', component: Funnel },
  eye: { type: 'component', component: Eye },
  eyeoff: { type: 'component', component: EyeOff },
  smileplus: { type: 'component', component: SmilePlus },
  send: { type: 'component', component: Send },
  languages: { type: 'component', component: Languages },
  SquareArrowOutUpRight: { type: 'component', component: SquareArrowOutUpRight },
  save: { type: 'component', component: Save },
  refresh: { type: 'component', component: RefreshCcw },
  check: { type: 'component', component: Check },
  pencilline: { type: 'component', component: PencilLine },
  mail: { type: 'component', component: Mail },
  ListFilter: { type: 'component', component: ListFilter },
  File: { type: 'component', component: File },
  fileplus: { type: 'component', component: FilePlus },
  Book: { type: 'component', component: Book },
  BookOpen: { type: 'component', component: BookOpen },
  CircleDot: { type: 'component', component: CircleDot },
  CircleQuestion: { type: 'component', component: QuestionMarkCircleIcon },
  LogOut: { type: 'component', component: LogOut },
  time: { type: 'component', component: Clock4 },
  copy: { type: 'component', component: Copy },
  archive: { type: 'component', component: PanelTopOpen },
  CornerDownRight: { type: 'component', component: CornerDownRight },
  circlex: { type: 'component', component: CircleX },
  LoaderCircle: { type: 'component', component: LoaderCircle },
  mdiAttachment: {
    type: 'component', component: defineComponent({
      components: { MdiIcon },
      setup() {
        return () => h(MdiIcon, { path: mdiAttachment })
      }
    })
  },
  mdiFormatStrikethroughVariant: {
    type: 'component', component: defineComponent({
      components: { MdiIcon },
      setup() {
        return () => h(MdiIcon, { path: mdiFormatStrikethroughVariant })
      }
    })
  },
  mdiFormatItalic: {
    type: 'component', component: defineComponent({
      components: { MdiIcon },
      setup() {
        return () => h(MdiIcon, { path: mdiFormatItalic })
      }
    })
  },
  mdiFormatBold: {
    type: 'component', component: defineComponent({
      components: { MdiIcon },
      setup() {
        return () => h(MdiIcon, { path: mdiFormatBold })
      }
    })
  },
  //mdi icon 
  mdiemailnewsletter: {
    type: 'component',
    component: defineComponent({
      components: { MdiIcon },
      setup() {
        return () => h(MdiIcon, { path: mdiEmailNewsletter })
      }
    })
  },
  mdiCheckCircle: {
    type: 'component',
    component: defineComponent({
      components: { MdiIcon },
      setup() {
        return () => h(MdiIcon, { path: mdiCheckCircle })
      }
    })
  },
  mdiInformation: {
    type: 'component',
    component: defineComponent({
      components: { MdiIcon },
      setup() {
        return () => h(MdiIcon, { path: mdiInformation })
      }
    })
  },
  mdiTrashCan: {
    type: 'component',
    component: defineComponent({
      components: { MdiIcon },
      setup() {
        return () => h(MdiIcon, { path: mdiTrashCan })
      }
    })
  },
  mdiHelpCircle: {
    type: 'component',
    component: defineComponent({
      components: { MdiIcon },
      setup() {
        return () => h(MdiIcon, { path: mdiHelpCircle })
      }
    })
  },
  mdiEmailFastOutline: {
    type: 'component',
    component: defineComponent({
      components: { MdiIcon },
      setup() {
        return () => h(MdiIcon, { path: mdiEmailFastOutline, size: 100 })
      }
    })
  },
  mdiHelpCircleOutline: {
    type: 'component',
    component: defineComponent({
      components: { MdiIcon },
      setup() {
        return () => h(MdiIcon, { path: mdiHelpCircleOutline, size: 100 })
      }
    })
  },
  mdiWhatsapp: {
    type: 'component',
    component: defineComponent({
      components: { MdiIcon },
      setup() {
        return () => h(MdiIcon, { path: mdiWhatsapp, size: 100 })
      }
    })
  },
  mdiArrowTopRight: {
    type: 'component',
    component: defineComponent({
      components: { MdiIcon },
      setup() {
        return () => h(MdiIcon, { path: mdiArrowTopRight, size: 100 })
      }
    })
  },

  // SVG sebagai <img> static
  b2bpharmacy: { type: 'svg', src: b2bpharmacy },
  b2cpharmacy: { type: 'svg', src: b2cpharmacy },
  b2cuser: { type: 'svg', src: b2cuser },
  b2bdistributor: { type: 'svg', src: b2bdistributor },
  community: { type: 'svg', src: community },
  whatsappSvg: { type: 'svg', src: whatsappSvg },
  generalnewsletter: { type: 'svg', src: generalnewsletter },
  savedfilter: { type: 'svg', src: savedfilter },
  exporthistory: { type: 'svg', src: exporthistory },
  campaign: { type: 'svg', src: campaign },
  file: { type: 'svg', src: file },
  list2: { type: 'svg', src: list },
  message: { type: 'svg', src: message },
  envelope: { type: 'svg', src: envelope },
  book: { type: 'svg', src: book },
  b2c: { type: 'svg', src: b2c },
  b2b2: { type: 'svg', src: b2b2 },
  write: { type: 'svg', src: write },
  trashsvg: { type: 'svg', src: trash },
  trashWhite: { type: 'svg', src: trashWhite },
  trashPrimary: { type: 'svg', src: trashPrimary },
  menu: { type: 'svg', src: menu },
  comm: { type: 'svg', src: comm },
  en: { type: 'svg', src: en },
  de: { type: 'svg', src: de },
  fr: { type: 'svg', src: fr },

}

export type IconName = keyof typeof iconMap

export function getIconSource(name: IconName): IconSource {
  return iconMap[name]
}