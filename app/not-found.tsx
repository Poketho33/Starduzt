import Link from 'next/link'

export default function NotFound() {
  return (
    <div className='min-h-[80vh] flex flex-col items-center justify-center bg-background px-4'>
      <h2 className='font-bold text-xl'>Not Found</h2>
      <p>Could not find requested resource</p>
      <Link href="/" className='mt-8 px-3 bg-secondary py-1 rounded-xl font-bold'>Return Home</Link>
    </div>
  )
}