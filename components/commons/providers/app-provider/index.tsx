import { ThemeProvider } from '@/components/commons/providers/theme-provider'
import { Toaster } from 'sonner'

function AppProvider({ children }: { children: React.ReactNode }) {
	return (
		<ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
			{children}
			<Toaster />
		</ThemeProvider>
	)
}

export default AppProvider
