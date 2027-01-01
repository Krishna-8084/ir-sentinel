export const phases = ['Detection', 'Investigation', 'Containment', 'Eradication', 'Recovery', 'Closure']
const make = (name, trigger, lists) => ({ name, trigger, phases: phases.map((p, i) => ({ name: p, items: lists[i] })) })

export const playbooks = {
  bruteforce: make('Brute Force', 'Many failed sign-ins for one or more accounts', [
    ['Confirm the alert: count failures, accounts and source IP addresses', 'Check whether any sign-in succeeded'],
    ['Check the source against threat intelligence and the VPN user list', 'Rule out a saved old password on the user’s own device', 'Review activity after any successful sign-in'],
    ['Block the source IP address', 'End active sessions', 'Disable or lock the targeted account if a sign-in succeeded'],
    ['Reset the password', 'Remove any new accounts, rules or MFA devices added by the attacker'],
    ['Re-enable the account with MFA', 'Monitor sign-ins for 7 days'],
    ['Record timeline and root cause', 'Review lockout and MFA policy']]),
  malware: make('Malware Infection', 'EDR or antivirus flags a harmful program', [
    ['Note host, user, file path and hash', 'Check whether the tool blocked or only detected it'],
    ['Find how the file arrived', 'Check process tree and network connections', 'Search all hosts for the same hash and addresses'],
    ['Capture volatile evidence', 'Isolate the endpoint', 'Block hash, domain and IP address'],
    ['Quarantine files and remove persistence', 'Reset credentials used on the host'],
    ['Reimage from a known-good image', 'Restore scanned data and patch', 'Monitor closely'],
    ['Write the report', 'Update detection rules and software install policy']]),
  phishing: make('Phishing', 'A user reports a suspicious email or a gateway flags one', [
    ['Get the original email with its headers', 'Note sender, subject, links and attachments'],
    ['Find every recipient', 'Find who clicked, opened or typed a password', 'Check the link or file only in a safe sandbox'],
    ['Block sender, domain and URL', 'Reset passwords and revoke sessions for affected users'],
    ['Purge the email from all mailboxes', 'Delete attacker mail rules and app consents'],
    ['Restore normal access with MFA', 'Monitor affected accounts'],
    ['Thank the reporter', 'Record lessons and update training']]),
  powershell: make('Suspicious PowerShell', 'PowerShell with unusual parent, flags or network activity', [
    ['Read command line, parent process, user and host', 'Set severity'],
    ['Decode any encoded command without running it', 'Review Events 4104 and Sysmon 1, 3, 11', 'Confirm with IT whether it is approved'],
    ['Capture memory', 'Isolate the host', 'Protect the account and block addresses'],
    ['Remove scripts, tasks and other persistence', 'Remove the delivery item (such as an email)', 'Reset credentials'],
    ['Reimage, patch and harden', 'Monitor for repeat activity'],
    ['Finish the report', 'Add detection rules and close the ticket']]),
  exfil: make('Data Exfiltration', 'Unusual volume or sensitive data leaving the network', [
    ['Confirm volume, destination, user and time', 'Check whether the destination is approved'],
    ['Identify which files and how sensitive they are', 'Check for archives and USB use', 'Speak to Legal before contacting the user'],
    ['Block the destination', 'Isolate the host and suspend the account', 'Preserve disk and logs'],
    ['Remove any malware or unapproved sync tools', 'Close the gap that allowed the upload'],
    ['Restore access only after approval', 'Monitor data movement'],
    ['Legal decides on notifications and reporting deadlines', 'Record lessons learned']]),
}
