import BlogIndex, { blogMetadata } from "@/components/blog/BlogIndex";

export const generateMetadata = () => blogMetadata({});

export default function Page() {
  return <BlogIndex params={Promise.resolve({})} />;
}
