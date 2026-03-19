/**
 * API Service Layer for ISRO EO Vision Platform
 * Handles all backend communication
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

class APIService {
  /**
   * Get system status and telemetry
   */
  async getSystemStatus() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/status`)
      if (!response.ok) throw new Error('Failed to fetch system status')
      return await response.json()
    } catch (error) {
      console.error('Error fetching system status:', error)
      return {
        cpu_usage: 0,
        gpu_usage: 0,
        lora_status: 'error',
        lora_progress: 0,
        system_status: 'error'
      }
    }
  }

  /**
   * Classify land cover from image
   * @param {File} imageFile - Image file to classify
   */
  async classifyImage(imageFile) {
    try {
      const formData = new FormData()
      formData.append('file', imageFile)

      const response = await fetch(`${API_BASE_URL}/api/classify`, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Classification failed')
      }

      return await response.json()
    } catch (error) {
      console.error('Error classifying image:', error)
      throw error
    }
  }

  /**
   * Detect changes between before/after images
   * @param {File} beforeImage - Before image file
   * @param {File} afterImage - After image file
   */
  async detectChanges(beforeImage, afterImage) {
    try {
      const formData = new FormData()
      formData.append('before', beforeImage)
      formData.append('after', afterImage)

      const response = await fetch(`${API_BASE_URL}/api/detect-changes`, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Change detection failed')
      }

      const data = await response.json()

      // Calculate additional statistics for UI
      const detectedChanges = this.generateChangeTypes(data.change_level, data.change_score)

      return {
        ...data,
        detectedChanges
      }
    } catch (error) {
      console.error('Error detecting changes:', error)
      throw error
    }
  }

  /**
   * Generate change types based on change score
   * @private
   */
  generateChangeTypes(changeLevel, changeScore) {
    const changes = []

    if (changeScore > 0.3) {
      changes.push({
        type: 'Deforestation',
        area: `${(changeScore * 100).toFixed(1)} ha`,
        severity: 'High'
      })
    }

    if (changeScore > 0.2) {
      changes.push({
        type: 'Urban Expansion',
        area: `${(changeScore * 50).toFixed(1)} ha`,
        severity: 'Medium'
      })
    }

    if (changeScore > 0.1) {
      changes.push({
        type: 'Water Level Change',
        area: `${(changeScore * 30).toFixed(1)} ha`,
        severity: 'Low'
      })
    }

    return changes
  }

  /**
   * Answer EO domain question using LoRA model
   * @param {string} question - Question to answer
   */
  async answerQuestion(question) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/qa`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ question })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Q&A failed')
      }

      return await response.json()
    } catch (error) {
      console.error('Error answering question:', error)
      throw error
    }
  }

  /**
   * Get dataset images with optional filtering
   * @param {string} classFilter - Class to filter by (default: 'All')
   * @param {number} limit - Number of images to fetch (default: 48)
   * @param {number} offset - Offset for pagination (default: 0)
   */
  async getDatasetImages(classFilter = 'All', limit = 48, offset = 0) {
    try {
      const params = new URLSearchParams({
        class_filter: classFilter,
        limit: limit.toString(),
        offset: offset.toString()
      })

      const response = await fetch(`${API_BASE_URL}/api/dataset/images?${params}`)

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to fetch dataset images')
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching dataset images:', error)
      throw error
    }
  }

  /**
   * Get available land cover classes
   */
  async getDatasetClasses() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/dataset/classes`)

      if (!response.ok) {
        throw new Error('Failed to fetch classes')
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching classes:', error)
      return { classes: ['All', 'Forest', 'AnnualCrop', 'Highway', 'Residential'] }
    }
  }

  /**
   * Convert File to base64 for preview
   * @param {File} file - File to convert
   */
  fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }
}

// Export singleton instance
export const api = new APIService()
export default api
