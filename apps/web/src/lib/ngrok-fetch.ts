const apiUrl = import.meta.env.VITE_API_URL ?? ''

if (typeof window !== 'undefined' && apiUrl.includes('ngrok')) {
  const originalFetch = window.fetch.bind(window)
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const targetUrl =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url

    if (targetUrl.startsWith(apiUrl) || targetUrl.includes('ngrok')) {
      const headers = new Headers(init?.headers)
      if (!headers.has('ngrok-skip-browser-warning')) {
        headers.set('ngrok-skip-browser-warning', 'true')
      }
      return originalFetch(input, { ...init, headers })
    }

    return originalFetch(input, init)
  }
}
