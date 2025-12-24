-- Initial schema for ShiftSphere shared database
CREATE TYPE "Role" AS ENUM ('COMPANY', 'ADMIN');
CREATE TYPE "RequestStatus" AS ENUM ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE "GenderPreference" AS ENUM ('ANY', 'MALE', 'FEMALE');

CREATE TABLE "Company" (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  industry TEXT,
  city TEXT,
  phone TEXT,
  "createdAt" TIMESTAMP DEFAULT NOW() NOT NULL
);

CREATE TABLE "User" (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  "passwordHash" TEXT NOT NULL,
  role "Role" NOT NULL,
  "companyId" TEXT REFERENCES "Company"(id),
  "isActive" BOOLEAN DEFAULT TRUE NOT NULL,
  "createdAt" TIMESTAMP DEFAULT NOW() NOT NULL
);

CREATE TABLE "EventRequest" (
  id TEXT PRIMARY KEY,
  "companyId" TEXT NOT NULL REFERENCES "Company"(id),
  "createdById" TEXT NOT NULL REFERENCES "User"(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  city TEXT NOT NULL,
  venue TEXT NOT NULL,
  address TEXT NOT NULL,
  "mapLink" TEXT,
  "startAt" TIMESTAMP NOT NULL,
  "endAt" TIMESTAMP NOT NULL,
  "ushersNeeded" INTEGER NOT NULL,
  "teamLeadersNeeded" INTEGER NOT NULL,
  "genderPreference" "GenderPreference" DEFAULT 'ANY' NOT NULL,
  "dressCode" TEXT,
  languages TEXT,
  "skillsTags" TEXT[] NOT NULL,
  "budgetMin" DOUBLE PRECISION,
  "budgetMax" DOUBLE PRECISION,
  "contactName" TEXT,
  "contactPhone" TEXT,
  "contactEmail" TEXT,
  status "RequestStatus" DEFAULT 'DRAFT' NOT NULL,
  "rejectionReason" TEXT,
  "submittedAt" TIMESTAMP,
  "approvedAt" TIMESTAMP,
  "rejectedAt" TIMESTAMP,
  "createdAt" TIMESTAMP DEFAULT NOW() NOT NULL,
  "updatedAt" TIMESTAMP DEFAULT NOW() NOT NULL
);

CREATE TABLE "Attachment" (
  id TEXT PRIMARY KEY,
  "requestId" TEXT NOT NULL REFERENCES "EventRequest"(id),
  "fileName" TEXT NOT NULL,
  url TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "createdAt" TIMESTAMP DEFAULT NOW() NOT NULL
);

CREATE TABLE "AuditLog" (
  id TEXT PRIMARY KEY,
  "actorUserId" TEXT NOT NULL REFERENCES "User"(id),
  action TEXT NOT NULL,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  metadata JSONB,
  "createdAt" TIMESTAMP DEFAULT NOW() NOT NULL
);
