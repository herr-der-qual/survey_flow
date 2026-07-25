import 'dotenv/config'
import { createApp } from './app.js'

const app = createApp()
const port = process.env.PORT
const server = app.listen(port, () => {
    console.log(`Server running on port ${port}`)
})


process.on('SIGTERM', () => {
    console.log('SIGTERM received, closing server...')
    server.close(() => {
        console.log('Server closed')
        process.exit(0)
    })
})

process.on('SIGINT', () => {
    console.log('SIGINT received, closing server...')
    server.close(() => {
        console.log('Server closed')
        process.exit(0)
    })
})