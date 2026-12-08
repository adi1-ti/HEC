import React, { useEffect, useState } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
let detectorPromise;

async function getDetector() {
  if (!detectorPromise) {
    detectorPromise = (async () => {
      await tf.ready();
      return cocoSsd.load({ base: 'mobilenet_v2' });
    })().catch(error => {
      detectorPromise = null;
      throw error;
    });
  }
  return detectorPromise;
}

export default function ElephantCountEstimator({ file, onUseEstimate }) {
  const [state, setState] = useState({ loading: false, count: null, error: '' });

  useEffect(() => {
    let active = true;
    if (!file) {
      setState({ loading: false, count: null, error: '' });
      return () => { active = false; };
    }
    setState({ loading: true, count: null, error: '' });
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = async () => {
      try {
        const detector = await getDetector();
        const predictions = await detector.detect(image, 30, 0.15);
        const count = predictions.filter(item => item.class.toLowerCase() === 'elephant').length;
        if (active) setState({ loading: false, count, error: '' });
      } catch (error) {
        if (active) setState({ loading: false, count: null, error: error.message || 'Image estimate unavailable.' });
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      if (active) setState({ loading: false, count: null, error: 'Could not read this image.' });
    };
    image.src = objectUrl;
    return () => { active = false; };
  }, [file]);

  if (!file) return null;
  return (
    <div style={{ marginTop: '10px', padding: '10px 12px', border: '1px solid #bfdbfe', background: '#eff6ff', borderRadius: '8px', color: '#1e3a8a', fontSize: '0.78rem' }}>
      {state.loading && <span>Estimating elephant count in your browser…</span>}
      {!state.loading && state.count !== null && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
          {state.count === 0 ? (
            <span><strong>No elephants detected by the prototype.</strong> This does not mean none are present. Enter the observed count manually and check the photo.</span>
          ) : (
            <>
              <span>Prototype estimate: <strong>{state.count} elephant{state.count === 1 ? '' : 's'} detected</strong>. Please check the photo; this can miss or miscount animals.</span>
              <button type="button" className="btn-secondary" onClick={() => onUseEstimate(state.count)} style={{ padding: '5px 9px', fontSize: '0.74rem' }}>Use estimate</button>
            </>
          )}
        </div>
      )}
      {!state.loading && state.error && <span>{state.error} You can still enter the count yourself.</span>}
      <div style={{ marginTop: '4px', color: '#475569', fontSize: '0.7rem' }}>The image is analyzed in this browser; it is not sent to the detection service.</div>
    </div>
  );
}
