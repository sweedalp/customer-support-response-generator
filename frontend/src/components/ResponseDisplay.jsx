import {
  Alert, Box, Card, CardContent, CardHeader,
  Chip, CircularProgress, Divider, IconButton,
  Skeleton, Tooltip, Typography
} from '@mui/material'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import { useState } from 'react'

const TEMPLATE_COLORS = {
  'Billing Support':            '#1565C0',
  'Technical Support':          '#2E7D32',
  'Delivery & Order Support':   '#E65100',
}

export default function ResponseDisplay({ result, loading, error }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    if (result?.response) {
      navigator.clipboard.writeText(result.response)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const accentColor = result ? (TEMPLATE_COLORS[result.template] ?? '#1565C0') : '#1565C0'

  return (
    <Card
      elevation={2}
      sx={{
        borderTop: `4px solid ${accentColor}`,
        minHeight: 420,
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <CardHeader
        avatar={<SmartToyIcon sx={{ color: accentColor }} />}
        title={
          <Typography variant="h6" fontWeight={700}>
            AI-Generated Response
          </Typography>
        }
        subheader="Enterprise-grade customer support reply"
        action={
          result && (
            <Tooltip title={copied ? 'Copied!' : 'Copy response'}>
              <IconButton onClick={handleCopy} size="small">
                {copied
                  ? <CheckCircleOutlineIcon fontSize="small" color="success" />
                  : <ContentCopyIcon fontSize="small" />
                }
              </IconButton>
            </Tooltip>
          )
        }
      />
      <Divider />
      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>

        {/* ── Error State ── */}
        {error && (
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* ── Loading State ── */}
        {loading && !error && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
              <CircularProgress size={18} />
              <Typography variant="body2" color="text.secondary">
                Generating response via Azure OpenAI...
              </Typography>
            </Box>
            <Skeleton variant="rounded" height={20} width="90%" />
            <Skeleton variant="rounded" height={20} width="75%" />
            <Skeleton variant="rounded" height={20} width="85%" />
            <Skeleton variant="rounded" height={20} width="60%" />
            <Skeleton variant="rounded" height={20} width="80%" />
          </Box>
        )}

        {/* ── Empty / Idle State ── */}
        {!loading && !error && !result && (
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              py: 6,
              opacity: 0.45
            }}
          >
            <SmartToyIcon sx={{ fontSize: 56, color: 'text.disabled' }} />
            <Typography variant="body2" color="text.secondary" textAlign="center">
              Fill out the form on the left and click<br />
              <strong>Generate Response</strong> to see the AI reply here.
            </Typography>
          </Box>
        )}

        {/* ── Result State ── */}
        {!loading && result && (
          <>
            {/* Template + Variables meta */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
              <Chip
                label={result.template}
                size="small"
                sx={{ bgcolor: accentColor, color: 'white', fontWeight: 600 }}
              />
              {Object.entries(result.variables)
                .filter(([k, v]) => k !== 'customer_query' && v && v !== 'N/A')
                .map(([k, v]) => (
                  <Chip
                    key={k}
                    label={`${k.replace(/_/g, ' ')}: ${v}`}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.7rem' }}
                  />
                ))
              }
            </Box>

            <Divider />

            {/* Customer Query Echo */}
            <Box sx={{ bgcolor: '#F8F9FA', borderRadius: 2, p: 1.5, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" mb={0.5}>
                CUSTOMER QUERY
              </Typography>
              <Typography variant="body2" color="text.secondary" fontStyle="italic">
                "{result.variables.customer_query}"
              </Typography>
            </Box>

            {/* AI Response */}
            <Box
              sx={{
                bgcolor: `${accentColor}08`,
                borderRadius: 2,
                p: 2,
                border: `1px solid ${accentColor}30`,
                flex: 1
              }}
            >
              <Typography variant="caption" fontWeight={700} color={accentColor} display="block" mb={1}>
                AI RESPONSE
              </Typography>
              <Typography variant="body1" lineHeight={1.75} sx={{ whiteSpace: 'pre-wrap' }}>
                {result.response}
              </Typography>
            </Box>

            {/* Word count */}
            <Typography variant="caption" color="text.disabled" textAlign="right">
              {result.response.split(/\s+/).filter(Boolean).length} words
            </Typography>
          </>
        )}

      </CardContent>
    </Card>
  )
}
