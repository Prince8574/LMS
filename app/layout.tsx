import './globals.css'
import './styles/course-global.css'
import './styles/header.css'
import './styles/footer.css'

export const metadata = {
  title: 'LearnSync LMS',
  description: 'Learning Management System with Offline Support',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  )
}
