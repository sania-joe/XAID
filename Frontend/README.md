# X-AID Frontend

A modern, elegant React.js frontend for the X-AID lung disease detection system. This application provides an intuitive interface for uploading chest X-rays and breathing audio recordings, with comprehensive AI analysis results and explainable AI visualizations.

## Features

### 🏥 Medical Data Upload
- **Chest X-Ray Upload**: Drag & drop or file browser for X-ray images
- **Camera Capture**: Direct X-ray capture using device camera
- **Breathing Audio**: Optional audio recording or file upload
- **Real-time Recording**: Built-in audio recorder with visualization
- **File Validation**: Size and type validation with error handling
- **Upload Progress**: Real-time progress tracking with visual indicators

### 🤖 AI Analysis
- **Dual-Modal Analysis**: X-ray and audio analysis with intelligent fusion
- **High Accuracy**: Advanced deep learning models for disease detection
- **Real-time Processing**: Live analysis with progress indicators

### 🔍 Explainable AI (XAI)
- **Grad-CAM Heatmaps**: Visual highlighting of affected lung regions
- **Audio Spectrograms**: Breathing pattern analysis with abnormality detection
- **Confidence Scores**: Transparent probability distributions
- **Clinical Insights**: Detailed explanations for healthcare professionals

### 📊 Analysis History & Management
- **History Tracking**: View all past analyses with filtering
- **Search & Filter**: Find specific analyses by status, date, or keywords
- **Statistics Dashboard**: Overview of analysis patterns and results
- **Export Reports**: Download analysis reports in PDF format
- **Delete Management**: Remove unwanted analyses from history

### 🎨 Modern UI/UX
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Glass Morphism**: Elegant glass-effect cards and components
- **Smooth Animations**: Framer Motion powered transitions
- **Medical Theme**: Professional healthcare-focused design
- **Accessibility**: WCAG compliant interface
- **Navigation System**: Tab-based navigation between sections
- **Progress Indicators**: Visual feedback for all operations
- **Error Handling**: User-friendly error messages and validation

## Technology Stack

- **React 18**: Modern React with hooks and functional components
- **Tailwind CSS**: Utility-first CSS framework with custom medical theme
- **Framer Motion**: Smooth animations and transitions
- **React Dropzone**: Drag & drop file uploads
- **React Webcam**: Camera integration for X-ray capture
- **React Audio Voice Recorder**: Audio recording capabilities
- **Lucide React**: Beautiful, customizable icons
- **React Hot Toast**: Elegant notifications
- **Chart.js**: Data visualization for results
- **Axios**: HTTP client for API communication
- **React Router**: Navigation and routing (if needed)

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd X-AID/Frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start the development server**
   ```bash
   npm start
   # or
   yarn start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000` to view the application.

### Building for Production

```bash
npm run build
# or
yarn build
```

The build artifacts will be stored in the `build/` directory.

## Project Structure

```
src/
├── components/          # React components
│   ├── Header.js       # Navigation header
│   ├── UploadSection.js # File upload interface
│   ├── ResultsSection.js # Analysis results display
│   └── LoadingSpinner.js # Loading animations
├── App.js              # Main application component
├── index.js            # Application entry point
└── index.css           # Global styles and Tailwind imports
```

## Key Components

### UploadSection
Handles all file upload functionality:
- X-ray image upload with drag & drop
- Camera capture integration
- Audio recording and file upload
- Real-time validation and feedback

### ResultsSection
Displays comprehensive analysis results:
- **Overview Tab**: Summary and combined results
- **X-Ray Tab**: Detailed X-ray analysis with probabilities
- **Audio Tab**: Breathing pattern analysis (when available)
- **XAI Tab**: Explainable AI visualizations

### LoadingSpinner
Elegant loading interface with:
- Progress indicators for each analysis step
- Medical-themed animations
- Clear status updates

## API Integration

The frontend is designed to integrate with a backend API. Currently uses mock data for demonstration. To connect to your backend:

1. Update the API endpoints in `App.js`
2. Replace mock data with actual API calls
3. Handle file uploads to your backend server
4. Process real analysis results

## Customization

### Styling
- Modify `tailwind.config.js` for theme customization
- Update `src/index.css` for global styles
- Component-specific styles use Tailwind classes

### Components
- All components are modular and reusable
- Props-based configuration
- Easy to extend and modify

### Animations
- Framer Motion animations can be customized
- Smooth transitions between states
- Loading and progress animations

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Medical Disclaimer

This application is designed to assist healthcare professionals and should not replace clinical judgment. Always consult with qualified medical professionals for diagnosis and treatment decisions.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

Built with ❤️ for better healthcare diagnostics 