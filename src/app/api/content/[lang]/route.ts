/**
 * 관리자 콘텐츠 API — 전체 ContentData 반환 (관리자 ContentProvider 전용)
 * GET /api/content/[lang]  (lang: 'en' | 'ko')
 *
 * 공개 화면은 서버 projection을 쓰고 이 번들을 읽지 않는다. 번들에는 RA 원본 필드(비용·프로모터·원본 라인업)가
 * 들어 있으므로 관리자 세션 없이는 응답하지 않는다.
 *
 * DB 없는 개발 환경: 503 반환 → ContentContext error state
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  fetchContentBundle,
  type ContentLocale,
} from '@/capabilities/content/contentBundle.server';
import { privateNoStoreJson, requireAdminSession } from '@/capabilities/auth/authRoute.server';
import { getDB } from '@/lib/db';
import { assertPublicPayloadSafe } from '@/lib/security/publicPayload';

function publicJson(payload: unknown, status = 200): NextResponse {
  assertPublicPayloadSafe(payload);
  return privateNoStoreJson(payload, { status });
}

function isContentLocale(lang: string): lang is ContentLocale {
  return lang === 'en' || lang === 'ko';
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ lang: string }> },
) {
  const denied = await requireAdminSession(request);
  if (denied) return denied;

  const { lang } = await params;

  if (!isContentLocale(lang)) {
    return publicJson(
      { success: false, error: { code: 'BAD_REQUEST', message: 'lang must be "en" or "ko"' } },
      400,
    );
  }

  const db = getDB();
  if (!db) {
    return publicJson(
      { success: false, error: { code: 'DB_UNAVAILABLE', message: 'Database not available' } },
      503,
    );
  }

  try {
    const data = await fetchContentBundle(db, lang);
    return publicJson({ success: true, data });
  } catch {
    return publicJson(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch content' } },
      500,
    );
  }
}
