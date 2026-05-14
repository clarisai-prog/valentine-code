import mongoose, { Schema, Model } from 'mongoose'

// ─── Tipos TypeScript ────────────────────────────────────────────────────────

export type SectionType =
  | 'typewriter_letter'
  | 'sealed_letter'
  | 'flip_cards'
  | 'playlist'
  | 'photo_gallery'
  | 'love_quiz'
  | 'harmony_meter'
  | 'yes_no_proposal'

export interface Song { title: string; artist?: string; url: string }
export interface FlipCard { photoUrl: string; message: string }
export interface Section { type: SectionType; order: number; config: Record<string, any> }

export interface IProject {
  slug: string
  ownerEmail?: string        // Sprint 4: vincula projeto ao criador
  senderName: string
  recipientName: string
  theme: 'rose' | 'purple' | 'sepia' | 'dark' | 'garden'
  sections: Section[]
  media: { photos: string[]; songs: Song[] }
  createdAt: Date
  updatedAt: Date
}

export interface IUser {
  email: string
  passwordHash: string
  slugs: string[]
  createdAt: Date
}

export interface IAnalytics {
  slug: string
  openedAt?: Date
  timeSpentSeconds?: number
  currentStep?: string
  completedAt?: Date
  harmonyPercent?: number
}

export interface IAcceptance {
  slug: string
  answer: 'yes' | 'no'
  message?: string
  answeredAt: Date
}

export interface ILovedSong {
  slug: string
  songIndex: number
  songTitle: string
  lovedAt: Date
}

export interface IQuizResponse {
  slug: string
  questionId: string
  emoji: string
  label: string
  answeredAt: Date
}

// ─── Schemas Mongoose ────────────────────────────────────────────────────────

const ProjectSchema = new Schema<IProject>(
  {
    slug:          { type: String, required: true, unique: true, index: true },
    ownerEmail:    { type: String, index: true },
    senderName:    { type: String, required: true, trim: true, maxlength: 80 },
    recipientName: { type: String, required: true, trim: true, maxlength: 80 },
    theme: { type: String, enum: ['rose','purple','sepia','dark','garden'], default: 'rose' },
    sections: [{
      type:   { type: String, required: true },
      order:  { type: Number, required: true },
      config: { type: Schema.Types.Mixed, default: {} },
    }],
    media: {
      photos: [{ type: String }],
      songs: [{ title: { type: String, required: true }, artist: String, url: { type: String, required: true } }],
    },
  },
  { timestamps: true }
)

const UserSchema = new Schema<IUser>(
  {
    email:        { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    slugs:        [{ type: String }],
  },
  { timestamps: true }
)

const AnalyticsSchema = new Schema<IAnalytics>(
  {
    slug:               { type: String, required: true, unique: true, index: true },
    openedAt:           Date,
    timeSpentSeconds:   { type: Number, min: 0 },
    currentStep:        String,
    completedAt:        Date,
    harmonyPercent:     { type: Number, min: 0, max: 100 },
  },
  { timestamps: true }
)

const AcceptanceSchema = new Schema<IAcceptance>(
  {
    slug:       { type: String, required: true, index: true },
    answer:     { type: String, enum: ['yes', 'no'], required: true },
    message:    { type: String, maxlength: 500 },
    answeredAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

const LovedSongSchema = new Schema<ILovedSong>(
  {
    slug:      { type: String, required: true, index: true },
    songIndex: { type: Number, required: true },
    songTitle: { type: String, required: true },
    lovedAt:   { type: Date, default: Date.now },
  },
  { timestamps: true }
)

const QuizResponseSchema = new Schema<IQuizResponse>(
  {
    slug:        { type: String, required: true, index: true },
    questionId:  { type: String, required: true },
    emoji:       String,
    label:       String,
    answeredAt:  { type: Date, default: Date.now },
  },
  { timestamps: true }
)

// ─── Modelos (safe para hot reload) ──────────────────────────────────────────

export const Project: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema)

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema)

export const Analytics: Model<IAnalytics> =
  mongoose.models.Analytics || mongoose.model<IAnalytics>('Analytics', AnalyticsSchema)

export const Acceptance: Model<IAcceptance> =
  mongoose.models.Acceptance || mongoose.model<IAcceptance>('Acceptance', AcceptanceSchema)

export const LovedSong: Model<ILovedSong> =
  mongoose.models.LovedSong || mongoose.model<ILovedSong>('LovedSong', LovedSongSchema)

export const QuizResponse: Model<IQuizResponse> =
  mongoose.models.QuizResponse || mongoose.model<IQuizResponse>('QuizResponse', QuizResponseSchema)
