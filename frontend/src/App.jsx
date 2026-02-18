import { useState } from 'react'
import {
  Box, Container, Typography, AppBar, Toolbar,
  Avatar, Chip, Divider
} from '@mui/material'
import SupportAgentIcon from '@mui/icons-material/SupportAgent'
import QueryForm from './components/QueryForm'
import ResponseDisplay from './components/ResponseDisplay'

export default function App() {
  const [result, setResult] = useState(null)   // { template, variables, response }
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* ── Top Bar ── */}
      <AppBar position="static" elevation={0} sx={{ bgcolor: 'primary.main' }}>
        <Toolbar sx={{ gap: 1.5 }}>
          <Avatar sx={{ bgcolor: 'secondary.main', width: 36, height: 36 }}>
            <SupportAgentIcon fontSize="small" />
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight={700} lineHeight={1.1}>
              Customer Support Response Generator
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              Powered by Azure OpenAI · GPT-4.1
            </Typography>
          </Box>
          <Box sx={{ ml: 'auto' }}>
            <Chip
              label="AI Enterprise Tool"
              size="small"
              sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: 'white', fontWeight: 500 }}
            />
          </Box>
        </Toolbar>
      </AppBar>

      {/* ── Main Content ── */}
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 3,
            alignItems: 'start'
          }}
        >
          {/* Left: Form */}
          <QueryForm
            onResult={setResult}
            onLoading={setLoading}
            onError={setError}
            loading={loading}
          />

          {/* Right: Response */}
          <ResponseDisplay result={result} loading={loading} error={error} />
        </Box>

        <Divider sx={{ my: 4 }} />
        <Typography variant="caption" color="text.secondary" textAlign="center" display="block">
          Week 4 Assignment · Prompt-Based AI System · Azure OpenAI
        </Typography>
      </Container>
    </Box>
  )
}
