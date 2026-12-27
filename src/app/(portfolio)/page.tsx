import HomePage from "@/components/home/HomePage";
import "./home.css";

export const revalidate = 3600; // revalidate at most every hour

export default function Home() {
  return <HomePage />;
}
