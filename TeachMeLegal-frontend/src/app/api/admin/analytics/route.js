import { NextResponse } from 'next/server';
import { getAllPosts } from '../../../../lib/blogsStore';
import { getRecordedEvents } from '../../../../lib/analyticsStore';
import { requireAdminSession, unauthorizedAdminResponse } from '../../../../lib/adminRouteGuard';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function formatDuration(seconds) {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}m ${rem}s`;
}

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const [posts, events] = await Promise.all([
      getAllPosts(false),
      getRecordedEvents(),
    ]);
    const totalBlogViews = posts.reduce((acc, p) => acc + (Number(p.views) || 0), 0);
    const totalSiteVisits = events.length;

    const sources = { Google: 0, Direct: 0, Referral: 0, Social: 0 };
    const visitorHits = new Map();
    const pageCounts = new Map();
    let dwellSum = 0;
    let dwellCount = 0;

    for (const evt of events) {
      const ref = String(evt.referrer || '').trim();
      let refHost = '';
      if (ref) {
        try {
          refHost = new URL(ref).hostname.toLowerCase();
        } catch {
          refHost = '';
        }
      }

      if (
        !refHost ||
        refHost === 'localhost' ||
        refHost === '127.0.0.1' ||
        refHost.includes('teachmelegal') ||
        refHost.includes('onrender.com')
      ) {
        sources.Direct += 1;
      } else if (
        refHost.includes('google.') ||
        refHost.includes('bing.') ||
        refHost.includes('duckduckgo.') ||
        refHost.includes('yahoo.')
      ) {
        sources.Google += 1;
      } else if (
        refHost.includes('youtube.') ||
        refHost.includes('youtu.be') ||
        refHost.includes('linkedin.') ||
        refHost.includes('whatsapp.') ||
        refHost.includes('t.me') ||
        refHost.includes('instagram.')
      ) {
        sources.Social += 1;
      } else {
        sources.Referral += 1;
      }

      if (evt.visitorId) {
        visitorHits.set(evt.visitorId, (visitorHits.get(evt.visitorId) || 0) + 1);
      }

      const p = String(evt.path || '/');
      pageCounts.set(p, (pageCounts.get(p) || 0) + 1);

      const d = Number(evt.durationSec || 0);
      if (d > 0) {
        dwellSum += d;
        dwellCount += 1;
      }
    }

    const totalForPct = Math.max(1, events.length);
    const pct = (count) => (events.length === 0 ? 0 : Math.round((count / totalForPct) * 100));

    const uniqueVisitors = visitorHits.size;
    const returningVisitors = Array.from(visitorHits.values()).filter((c) => c >= 2).length;
    const returningPct = uniqueVisitors > 0 ? ((returningVisitors / uniqueVisitors) * 100).toFixed(1) : '0.0';
    const organicPct = events.length > 0 ? ((sources.Google / events.length) * 100).toFixed(1) : '0.0';
    const avgDuration = dwellCount > 0 ? formatDuration(dwellSum / dwellCount) : '0s (Live)';

    const popularBlogs = [...posts]
      .sort((a, b) => (Number(b.views) || 0) - (Number(a.views) || 0))
      .slice(0, 10);

    const topPages = Array.from(pageCounts.entries())
      .map(([path, hits]) => ({ path, hits }))
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 6);

    const trafficSources = [
      {
        name: 'Organic Google & Search',
        percentage: pct(sources.Google),
        color: '#3b82f6',
        visitors: `${sources.Google} visits`,
      },
      {
        name: 'Direct & Bookmarks',
        percentage: pct(sources.Direct),
        color: '#cfa856',
        visitors: `${sources.Direct} visits`,
      },
      {
        name: 'University & Web Referrals',
        percentage: pct(sources.Referral),
        color: '#10b981',
        visitors: `${sources.Referral} visits`,
      },
      {
        name: 'YouTube & Social Channels',
        percentage: pct(sources.Social),
        color: '#8b5cf6',
        visitors: `${sources.Social} visits`,
      },
    ];

    return NextResponse.json({
      success: true,
      stats: {
        totalViews: totalBlogViews,
        totalSiteVisits,
        totalCombinedViews: totalBlogViews + totalSiteVisits,
        publishedBlogs: posts.filter((p) => p.published !== false).length,
        trackedEvents: events.length,
        uniqueVisitors,
        avgDuration,
        returningReaders: `${returningPct}%`,
        organicTraffic: `${organicPct}%`,
      },
      popularBlogs,
      trafficSources,
      topPages,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
