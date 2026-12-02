const baseUrl = process.env.AUTOMATION_BASE_URL ?? "http://localhost:3000";
const secret = process.env.AUTOMATION_SECRET;

const response = await fetch(`${baseUrl}/api/automation/run`, {
  method: "POST",
  headers: secret ? { "x-automation-secret": secret } : {},
});

const body = await response.text();

if (!response.ok) {
  throw new Error(`Automation failed: ${response.status} ${body}`);
}

console.log(body);
