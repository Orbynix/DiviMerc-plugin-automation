import React, { useState } from 'react';

const EXAMPLE_FEATURES = [
  'ProductGallery module now supports video uploads. Users can upload MP4/WebM videos, play them with autoplay toggle, and view captions in multiple languages.',
  'VariationSwatches should support custom colors for product attributes. Add color picker in admin, display swatches on product page with live inventory sync.',
  'AddToCart button should show loading state during purchase, disable when out of stock, and display error messages on failure.',
];

export default function NewFeature() {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('http://localhost:5000/api/features', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description,
          targetModules: ['ProductGallery', 'VariationSwatches'],
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
        setDescription('');
        setTimeout(() => {
          alert(`Generated ${data.generatedTestCount} test cases! Check the Test Results page.`);
        }, 1000);
      } else {
        setError(data.error || 'Unknown error');
      }
    } catch (err) {
      setError(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleExample = (example) => {
    setDescription(example);
  };

  return (
    <div className="new-feature-page">
      <h1>Create New Test Suite</h1>
      <p className="subtitle">Describe a feature and we'll generate comprehensive test cases automatically</p>

      <form onSubmit={handleSubmit} className="feature-form">
        <div className="form-group">
          <label htmlFor="description">Feature Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the feature you want to test..."
            rows={8}
            required
          />
          <p className="help-text">
            Include: what the feature does, which modules are affected, supported devices/browsers, and expected behavior
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {result && <div className="alert alert-success">✅ {result.message}</div>}

        <button 
          type="submit" 
          disabled={!description || loading}
        >
          {loading ? '🔄 Generating Tests...' : '✨ Generate & Run Tests'}
        </button>
      </form>

      <section className="examples">
        <h2>Example Features</h2>
        <p className="subtitle">Click an example to try it out</p>
        
        <div className="examples-grid">
          {EXAMPLE_FEATURES.map((example, idx) => (
            <div 
              key={idx}
              className="example-card"
              onClick={() => handleExample(example)}
            >
              <p>{example}</p>
              <button 
                type="button"
                className="btn-secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  handleExample(example);
                }}
              >
                Use This Example
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="tips">
        <h2>💡 Tips for Better Test Generation</h2>
        <ul>
          <li><strong>Be specific:</strong> Describe exact functionality</li>
          <li><strong>Include constraints:</strong> Mention devices and browsers</li>
          <li><strong>Name modules:</strong> Reference DiviMerce modules</li>
          <li><strong>State expectations:</strong> What should happen</li>
        </ul>
      </section>
    </div>
  );
}
