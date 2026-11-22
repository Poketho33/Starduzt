import 'server-only'

import type { Metadata } from 'next';

import ClientSide from './clientside';

export const metadata: Metadata = {
  title: "Log in",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <>
      <ClientSide />
    </>
  )
}