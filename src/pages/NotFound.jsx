import { Link } from 'react-router-dom'
export default function NotFound() {
  return <div><h1>Page not found</h1><p className="mt-2"><Link to="/" className="text-cyan underline">Go to the overview</Link></p></div>
}
