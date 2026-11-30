import FilmPortfolioView from '@/components/film-preview/FilmPortfolioView';
import { createSupabaseServerAnonClient } from '@/lib/supabase-server';
import {
  cleanPortfolioData,
  DEFAULT_PORTFOLIO_DATA,
  type PortfolioData,
} from '@/lib/portfolio-store';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function getPublishedPortfolioData(): Promise<PortfolioData> {
  const client = createSupabaseServerAnonClient();
  if (!client) {
    console.error('Home page SSR: Supabase anon client is not configured; using DEFAULT_PORTFOLIO_DATA.');
    return DEFAULT_PORTFOLIO_DATA;
  }

  try {
    const { data, error } = await client
      .from('portfolio_content')
      .select('content')
      .eq('id', 'main')
      .maybeSingle();

    if (error) {
      console.error('Home page SSR Supabase query error:', error.message);
      return DEFAULT_PORTFOLIO_DATA;
    }

    if (!data?.content || Object.keys(data.content).length === 0) {
      return DEFAULT_PORTFOLIO_DATA;
    }

    return cleanPortfolioData(data.content as Partial<PortfolioData>);
  } catch (err) {
    console.error('Home page SSR unexpected fetch error:', err);
    return DEFAULT_PORTFOLIO_DATA;
  }
}

export default async function Home() {
  const initialData = await getPublishedPortfolioData();
  return <FilmPortfolioView initialData={initialData} />;
}
