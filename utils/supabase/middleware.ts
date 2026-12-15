import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_ROUTES = new Set(["/sign-in", "/activate"]);
const FORBIDDEN_ROUTE = "/forbidden";
const ALLOWED_ROLES = new Set(["staff", "admin"]);

function redirectWithCookies(url: URL, source: NextResponse) {
  const response = NextResponse.redirect(url);
  source.cookies.getAll().forEach(({ name, value, ...options }) => {
    response.cookies.set(name, value, options);
  });

  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = source.headers.get(header);
    if (value) {
      response.headers.set(header, value);
    }
  }

  return response;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith("/auth/")) {
    return supabaseResponse;
  }

  const isPublicRoute = PUBLIC_ROUTES.has(pathname);
  const isForbiddenRoute = pathname === FORBIDDEN_ROUTE;

  if (!user) {
    if (isPublicRoute) {
      return supabaseResponse;
    }

    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    return redirectWithCookies(url, supabaseResponse);
  }

  const { data: profile } = await supabase
    .from("users")
    .select("role, status")
    .eq("id", user.id)
    .maybeSingle();

  const isAuthorized =
    profile?.status === "active" && ALLOWED_ROLES.has(profile?.role);

  if (!isAuthorized) {
    if (isForbiddenRoute) {
      return supabaseResponse;
    }

    const url = request.nextUrl.clone();
    url.pathname = FORBIDDEN_ROUTE;
    return redirectWithCookies(url, supabaseResponse);
  }

  if (isPublicRoute || isForbiddenRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return redirectWithCookies(url, supabaseResponse);
  }

  return supabaseResponse;
}
