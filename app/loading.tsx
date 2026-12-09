import { Loader } from "@/components/Loader";

export default function Loading() {
  return (
    <div className="flex min-h-[100vh] items-center justify-center">
      <Loader />
    </div>
  );
}