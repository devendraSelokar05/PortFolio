import { NextResponse } from "next/server";

import { blogPosts as blogData } from "@/lib/blog-data";
export async function GET() {
  try {
    // In a real application, you would fetch this data from a database
    return NextResponse.json(blogData);
  } catch (error) {
    console.error("Error fetching blog posts:", error);
    return NextResponse.json({
      error: "Failed to fetch blog posts"
    }, {
      status: 500
    });
  }
}