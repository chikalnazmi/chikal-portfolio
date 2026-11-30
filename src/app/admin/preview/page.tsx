import Link from 'next/link';
import { redirect } from 'next/navigation';
import { verifyAdminSession } from '@/lib/admin-auth';
import { isSupabaseAdminConfigured, supabaseAdmin } from '@/lib/supabase-server';
import {
  cleanPortfolioData,
  DEFAULT_PORTFOLIO_DATA,
  type PortfolioData,
} from '@/lib/portfolio-store';
import FilmPortfolioView from '@/components/film-preview/FilmPortfolioView';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminDraftPreviewPage() {
  const session = await verifyAdminSession();
  if (!session) {
    redirect('/admin');
  }

  let initialData: PortfolioData = DEFAULT_PORTFOLIO_DATA;
  let sourceLabel = 'Default Fallback';

  if (supabaseAdmin && isSupabaseAdminConfigured) {
    const { data: rows } = await supabaseAdmin
      .from('portfolio_content')
      .select('id, content')
      .in('id', ['draft', 'main']);

    const byId = new Map((rows || []).map((r) => [r.id, r.content as Partial<PortfolioData>]));
    const draftContent = byId.get('draft');
    const mainContent = byId.get('main');

    if (draftContent && Object.keys(draftContent).length > 0) {
      initialData = cleanPortfolioData(draftContent);
      sourceLabel = 'Working Draft';
    } else if (mainContent && Object.keys(mainContent).length > 0) {
      initialData = cleanPortfolioData(mainContent);
      sourceLabel = 'Live Fallback';
    }
  }

  return (
    <div className="relative">
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[120] flex flex-wrap items-center gap-3 px-4 py-2 rounded-full bg-[#293326]/95 border border-white/25 backdrop-blur-xl text-white shadow-2xl">
        <span className="px-2.5 py-0.5 rounded-full bg-[#873F50] text-[10px] font-mono uppercase tracking-wider font-semibold">
          {sourceLabel}
        </span>
        <span className="text-xs text-white/85">
          Pratinjau Draft (tidak terlihat oleh publik)
        </span>
        <Link
          href="/admin"
          className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors"
        >
          ← Kembali ke CMS
        </Link>
      </div>

      <FilmPortfolioView initialData={initialData} isPreview />
    </div>
  );
}
