import { useState } from 'react'
import axios from 'axios'
import {
  Box, Button, Card, CardContent, CardHeader,
  FormControl, FormControlLabel, InputLabel,
  MenuItem, Radio, RadioGroup, Select, TextField,
  Typography, Divider, Tooltip
} from '@mui/material'
import SendIcon from '@mui/icons-material/Send'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'

const TEMPLATES = [
  { value: 'billing',   label: '💳 Billing Support',        color: '#1565C0' },
  { value: 'technical', label: '🔧 Technical Support',      color: '#2E7D32' },
  { value: 'delivery',  label: '📦 Delivery & Order Support', color: '#E65100' },
]

const ISSUE_TYPES = [
  'App crash / freeze',
  'Login / authentication',
  'Slow performance',
  'Feature not working',
  'Data loss / sync error',
  'Installation error',
]

export default function QueryForm({ onResult, onLoading, onError, loading }) {
  const [template, setTemplate]           = useState('billing')
  const [customerQuery, setCustomerQuery] = useState('')
  const [productName, setProductName]     = useState('')
  const [tone, setTone]                   = useState('formal')
  const [issueType, setIssueType]         = useState(ISSUE_TYPES[0])
  const [orderId, setOrderId]             = useState('')

  const selectedTemplate = TEMPLATES.find(t => t.value === template)

  const handleSubmit = async (e) => {
    e.preventDefault()
    onError(null)
    onResult(null)
    onLoading(true)

    try {
      const payload = {
        template,
        customer_query: customerQuery,
        product_name:   productName || 'Our Company',
        tone,
        issue_type:     issueType,
        order_id:       orderId || 'N/A',
      }
      const { data } = await axios.post('/api/generate', payload)
      onResult(data)
    } catch (err) {
      onError(err.response?.data?.error || 'Something went wrong. Is the Flask server running?')
    } finally {
      onLoading(false)
    }
  }

  return (
    <Card elevation={2} sx={{ borderTop: `4px solid ${selectedTemplate.color}` }}>
      <CardHeader
        title={
          <Typography variant="h6" fontWeight={700}>
            Build Your Query
          </Typography>
        }
        subheader="Select a template and fill in the details below"
      />
      <Divider />
      <CardContent component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>

        {/* ── Template Selector ── */}
        <Box>
          <Typography variant="subtitle2" fontWeight={600} mb={1} color="text.secondary">
            Support Category
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {TEMPLATES.map((t) => (
              <Box
                key={t.value}
                onClick={() => setTemplate(t.value)}
                sx={{
                  px: 2, py: 1.2,
                  borderRadius: 2,
                  border: '2px solid',
                  borderColor: template === t.value ? t.color : 'divider',
                  bgcolor: template === t.value ? `${t.color}11` : 'transparent',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  '&:hover': { borderColor: t.color, bgcolor: `${t.color}08` }
                }}
              >
                <Typography fontWeight={template === t.value ? 600 : 400} fontSize="0.9rem">
                  {t.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Divider />

        {/* ── Customer Query ── */}
        <TextField
          label="Customer Query *"
          multiline
          rows={4}
          value={customerQuery}
          onChange={e => setCustomerQuery(e.target.value)}
          required
          placeholder="Paste or type the customer's message here..."
          fullWidth
        />

        {/* ── Product / Company Name ── */}
        <TextField
          label="Product / Company Name"
          value={productName}
          onChange={e => setProductName(e.target.value)}
          placeholder="e.g. CloudStore Pro"
          fullWidth
        />

        {/* ── Issue Type (technical only) ── */}
        {template === 'technical' && (
          <FormControl fullWidth>
            <InputLabel>Issue Type</InputLabel>
            <Select
              label="Issue Type"
              value={issueType}
              onChange={e => setIssueType(e.target.value)}
            >
              {ISSUE_TYPES.map(it => (
                <MenuItem key={it} value={it}>{it}</MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {/* ── Order ID (delivery only) ── */}
        {template === 'delivery' && (
          <TextField
            label="Order ID (optional)"
            value={orderId}
            onChange={e => setOrderId(e.target.value)}
            placeholder="e.g. ORD-2025-98765"
            fullWidth
          />
        )}

        {/* ── Tone ── */}
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
            <Typography variant="subtitle2" fontWeight={600} color="text.secondary">
              Response Tone
            </Typography>
            <Tooltip title="Controls the language style of the AI response">
              <InfoOutlinedIcon sx={{ fontSize: 15, color: 'text.disabled' }} />
            </Tooltip>
          </Box>
          <RadioGroup
            row
            value={tone}
            onChange={e => setTone(e.target.value)}
          >
            <FormControlLabel value="formal"   control={<Radio size="small" />} label="Formal" />
            <FormControlLabel value="friendly" control={<Radio size="small" />} label="Friendly" />
          </RadioGroup>
        </Box>

        {/* ── Submit ── */}
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={loading || !customerQuery.trim()}
          endIcon={<SendIcon />}
          sx={{
            mt: 0.5,
            bgcolor: selectedTemplate.color,
            '&:hover': { bgcolor: selectedTemplate.color, filter: 'brightness(0.9)' }
          }}
        >
          {loading ? 'Generating...' : 'Generate Response'}
        </Button>

      </CardContent>
    </Card>
  )
}
