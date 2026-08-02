$raw = [Console]::In.ReadToEnd()
$data = $raw | ConvertFrom-Json

$toolName = $data.tool_name
$content = ""

if ($toolName -eq 'Write') {
	$content = $data.tool_input.content
} elseif ($toolName -eq 'Edit') {
	$content = $data.tool_input.new_string
}

if ([string]::IsNullOrEmpty($content)) {
	exit 0
}

$lineCount = ($content -split "`n").Count

if ($lineCount -gt 500) {
	$result = @{
		hookSpecificOutput = @{
			hookEventName            = 'PreToolUse'
			permissionDecision       = 'ask'
			permissionDecisionReason = "This $toolName call writes $lineCount lines (over the 500-line guard threshold) - please confirm before proceeding."
		}
	}
	$result | ConvertTo-Json -Depth 5
}

exit 0
