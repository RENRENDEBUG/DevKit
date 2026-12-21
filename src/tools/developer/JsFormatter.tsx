import { AsyncFormatTool } from '@/components/tools/AsyncFormatTool';
import { formatJavaScript } from './formatterTools';

export function JsFormatter() {
  return (
    <AsyncFormatTool
      format={formatJavaScript}
      testIdPrefix="js-formatter"
      placeholder={"const user={name:'DevKit',tools:30};function greet(u){return `Hello ${u.name}`}"}
    />
  );
}
