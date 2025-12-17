import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { UploadCloud } from 'lucide-react'
import API_BASE_URL from '../../config/api'
import './index.css'

const ImageUploader = ({ onUploadSuccess }) => {
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState('')
    const [preview, setPreview] = useState('')

    const onDrop = useCallback(
        async (acceptedFiles) => {
            const file = acceptedFiles[0]
            if (!file) return

            setUploading(true)
            setError('')

            // Create local preview immediately
            const objectUrl = URL.createObjectURL(file)
            setPreview(objectUrl)

            const formData = new FormData()
            formData.append('image', file)

            try {
                const response = await fetch(`${API_BASE_URL}/upload`, {
                    method: 'POST',
                    body: formData,
                })

                if (!response.ok) throw new Error('Upload failed')

                const data = await response.text() // Returns path string
                // The backend returns relative path like /uploads/image-123.jpg
                // We need to prepend local server URL for now
                const fullUrl = `${API_BASE_URL.replace('/api', '')}${data}`
                onUploadSuccess(fullUrl)
            } catch (err) {
                setError('Failed to upload image. Please try again.')
                console.error(err)
            } finally {
                setUploading(false)
            }
        },
        [onUploadSuccess]
    )

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
        },
        multiple: false,
    })

    return (
        <div className="image-uploader-container">
            <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
                <input {...getInputProps()} />
                {preview ? (
                    <div className="preview-container">
                        <img src={preview} alt="Upload preview" className="image-preview" />
                        <div className="overlay">
                            <p>Click or Drop to Replace</p>
                        </div>
                    </div>
                ) : (
                    <div className="placeholder-content">
                        <UploadCloud size={48} className="upload-icon" />
                        {isDragActive ? (
                            <p>Drop the image here ...</p>
                        ) : (
                            <p>Drag & drop product image here, or click to select</p>
                        )}
                        <span className="sub-text">Supports JPG, PNG, WEBP</span>
                    </div>
                )}
            </div>
            {uploading && <p className="status-text">Uploading...</p>}
            {error && <p className="error-text">{error}</p>}
        </div>
    )
}

export default ImageUploader
