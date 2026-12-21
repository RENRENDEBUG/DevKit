import { AsyncFormatTool } from '@/components/tools/AsyncFormatTool';
import { formatCss } from './formatterTools';

export function CssFormatter() {
  return (
    <AsyncFormatTool
      format={formatCss}
      testIdPrefix="css-formatter"
      placeholder={'body{color:#e6edf3;font-family:system-ui}.card{padding:16px;border:1px solid #242c37}'}
    />
  );
}
