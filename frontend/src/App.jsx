import { useState, useEffect, useRef } from 'react';

export default function App() {
  const [stockData, setStockData] = useState([]);
  const [connected, setConnected] = useState(false);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [symbol, setSymbol] = useState('AAPL');
  const [stockInfo, setStockInfo] = useState(null);
  const [popularStocks, setPopularStocks] = useState([]);
  const [error, setError] = useState('');
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const wsRef = useRef(null);
  
  const BACKEND_URL = 'http://localhost:8000';
  const WS_URL = 'ws://localhost:8000';

  // Styles
  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1e293b 0%, #581c87 50%, #1e293b 100%)',
      padding: '2rem',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    maxWidth: {
      maxWidth: '1400px',
      margin: '0 auto'
    },
    card: {
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(16px)',
      borderRadius: '16px',
      padding: '1.5rem',
      marginBottom: '1.5rem',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1.5rem',
      flexWrap: 'wrap',
      gap: '1rem'
    },
    title: {
      fontSize: '2.5rem',
      fontWeight: 'bold',
      color: 'white',
      marginBottom: '0.5rem',
      margin: 0
    },
    subtitle: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '0.875rem',
      marginTop: '0.25rem'
    },
    statusContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      marginTop: '0.5rem'
    },
    statusDot: {
      width: '12px',
      height: '12px',
      borderRadius: '50%',
      backgroundColor: '#22c55e',
      animation: 'pulse 2s infinite'
    },
    statusDotDisconnected: {
      width: '12px',
      height: '12px',
      borderRadius: '50%',
      backgroundColor: '#ef4444'
    },
    statusText: {
      color: 'rgba(255, 255, 255, 0.8)',
      fontSize: '0.875rem'
    },
    inputSection: {
      textAlign: 'right'
    },
    inputLabel: {
      color: 'rgba(255, 255, 255, 0.6)',
      fontSize: '0.875rem',
      marginBottom: '0.25rem',
      display: 'block'
    },
    input: {
      background: 'rgba(255, 255, 255, 0.2)',
      color: 'white',
      fontSize: '1.5rem',
      fontWeight: 'bold',
      padding: '0.5rem 1rem',
      borderRadius: '8px',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      width: '120px',
      textAlign: 'center',
      textTransform: 'uppercase',
      outline: 'none'
    },
    priceGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '1rem',
      marginTop: '1.5rem'
    },
    priceCard: {
      background: 'rgba(255, 255, 255, 0.05)',
      borderRadius: '12px',
      padding: '1rem',
      border: '1px solid rgba(255, 255, 255, 0.1)'
    },
    priceLabel: {
      color: 'rgba(255, 255, 255, 0.6)',
      fontSize: '0.875rem',
      marginBottom: '0.5rem'
    },
    priceValue: {
      fontSize: '2rem',
      fontWeight: 'bold'
    },
    stockButtons: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '0.5rem',
      marginTop: '1rem'
    },
    stockButton: {
      background: 'rgba(139, 92, 246, 0.2)',
      color: 'white',
      border: '1px solid rgba(139, 92, 246, 0.4)',
      padding: '0.5rem 1rem',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '0.875rem',
      fontWeight: '500',
      transition: 'all 0.3s ease'
    },
    stockButtonActive: {
      background: 'rgba(139, 92, 246, 0.5)',
      border: '1px solid rgba(139, 92, 246, 0.8)',
      transform: 'scale(1.05)'
    },
    chartTitle: {
      fontSize: '1.5rem',
      fontWeight: 'bold',
      color: 'white',
      marginBottom: '1rem',
      marginTop: 0
    },
    chartContainer: {
      position: 'relative',
      width: '100%',
      height: '400px'
    },
    loading: {
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    loadingContent: {
      textAlign: 'center'
    },
    spinner: {
      width: '64px',
      height: '64px',
      border: '4px solid rgba(139, 92, 246, 0.2)',
      borderTop: '4px solid #8b5cf6',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      margin: '0 auto 1rem'
    },
    loadingText: {
      color: 'rgba(255, 255, 255, 0.6)',
      fontSize: '1.125rem'
    },
    note: {
      marginTop: '1.5rem',
      background: 'rgba(255, 255, 255, 0.05)',
      backdropFilter: 'blur(16px)',
      borderRadius: '12px',
      padding: '1rem',
      border: '1px solid rgba(255, 255, 255, 0.1)'
    },
    noteText: {
      color: 'rgba(255, 255, 255, 0.6)',
      fontSize: '0.875rem',
      lineHeight: '1.5',
      margin: 0
    },
    errorMessage: {
      background: 'rgba(239, 68, 68, 0.1)',
      border: '1px solid rgba(239, 68, 68, 0.3)',
      color: '#fca5a5',
      padding: '1rem',
      borderRadius: '8px',
      marginTop: '1rem'
    }
  };

  // Add animations
  useEffect(() => {
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }
      @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(styleSheet);
    return () => document.head.removeChild(styleSheet);
  }, []);

  // Fetch popular stocks from backend
  useEffect(() => {
    fetch(`${BACKEND_URL}/api/stocks/popular`)
      .then(res => res.json())
      .then(data => setPopularStocks(data))
      .catch(err => console.error('Error fetching popular stocks:', err));
  }, []);

  // Fetch current stock info from backend REST API
  useEffect(() => {
    fetch(`${BACKEND_URL}/api/stock/${symbol}`)
      .then(res => res.json())
      .then(data => {
        setStockInfo(data);
        if (data.currentPrice) {
          setCurrentPrice(data.currentPrice);
        }
      })
      .catch(err => console.error('Error fetching stock info:', err));
  }, [symbol]);

  // Initialize Chart
  useEffect(() => {
    const loadChart = async () => {
      const Chart = (await import('chart.js/auto')).default;
      
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
       if (!chartRef.current) return;
      const ctx = chartRef.current.getContext('2d');
      chartInstance.current = new Chart(ctx, {
        type: 'line',
        data: {
          labels: [],
          datasets: [{
            label: `${symbol} Price ($)`,
            data: [],
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.1)',
            borderWidth: 3,
            tension: 0.4,
            fill: true,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: '#8b5cf6',
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true,
              labels: {
                color: 'rgba(255, 255, 255, 0.8)',
                font: { size: 14 }
              }
            },
            tooltip: {
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              titleColor: 'white',
              bodyColor: 'white',
              borderColor: 'rgba(255, 255, 255, 0.2)',
              borderWidth: 1,
              padding: 12,
              displayColors: false
            }
          },
          scales: {
            x: {
              ticks: { 
                color: 'rgba(255, 255, 255, 0.5)',
                maxRotation: 45,
                minRotation: 45
              },
              grid: { 
                color: 'rgba(255, 255, 255, 0.1)',
                drawBorder: false
              }
            },
            y: {
              ticks: { 
                color: 'rgba(255, 255, 255, 0.5)',
                callback: (value) => '$' + value.toFixed(2)
              },
              grid: { 
                color: 'rgba(255, 255, 255, 0.1)',
                drawBorder: false
              }
            }
          }
        }
      });
    };

    loadChart();

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [symbol]);

  // WebSocket connection to backend
  useEffect(() => {
    if (wsRef.current) {
      wsRef.current.close();
    }

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('✅ Connected to Backend WebSocket');
      setConnected(true);
      setError('');
      
      // Subscribe to symbol
      ws.send(JSON.stringify({
        'type': 'subscribe',
        'symbol': symbol
      }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.type === 'trade' && data.data && data.data.length > 0) {
          const trade = data.data[0];
          const now = new Date(trade.t);
          const time = now.toLocaleTimeString();
          const price = parseFloat(trade.p.toFixed(2));
          
          console.log(`📊 ${symbol}: $${price} at ${time}`);
          
          setCurrentPrice(price);
          
          setStockData(prevData => {
            const newData = [...prevData, { time, price }];
            if (newData.length > 30) {
              return newData.slice(1);
            }
            return newData;
          });

          if (chartInstance.current) {
            const chart = chartInstance.current;
            chart.data.labels.push(time);
            chart.data.datasets[0].data.push(price);
            
            if (chart.data.labels.length > 30) {
              chart.data.labels.shift();
              chart.data.datasets[0].data.shift();
            }
            
            chart.update('none');
          }
        }
      } catch (err) {
        console.error('Error parsing message:', err);
      }
    };

    ws.onerror = (error) => {
      console.error('❌ WebSocket Error:', error);
      setConnected(false);
      setError('Cannot connect to backend. Make sure server is running on port 8000.');
    };

    ws.onclose = () => {
      console.log('🔌 WebSocket Disconnected');
      setConnected(false);
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          'type': 'unsubscribe',
          'symbol': symbol
        }));
        ws.close();
      }
    };
  }, [symbol]);

  const handleSymbolChange = (newSymbol) => {
    setSymbol(newSymbol.toUpperCase());
    setStockData([]);
    setCurrentPrice(0);
    
    if (chartInstance.current) {
      chartInstance.current.data.labels = [];
      chartInstance.current.data.datasets[0].data = [];
      chartInstance.current.update();
    }
  };

  const getPriceColor = () => {
    if (stockData.length < 2) return '#9ca3af';
    const lastPrice = stockData[stockData.length - 1].price;
    const prevPrice = stockData[stockData.length - 2].price;
    return lastPrice > prevPrice ? '#22c55e' : lastPrice < prevPrice ? '#ef4444' : '#9ca3af';
  };

  const getPriceChange = () => {
    if (!stockInfo) return { value: 0, percentage: 0 };
    return {
      value: stockInfo.change || 0,
      percentage: stockInfo.percentChange || 0
    };
  };

  const change = getPriceChange();

  return (
    <div style={styles.container}>
      <div style={styles.maxWidth}>
        {/* Header Card */}
        <div style={styles.card}>
          <div style={styles.header}>
            <div>
              <h1 style={styles.title}>📈 Real-time Stock Chart</h1>
              <div style={styles.subtitle}>Backend + Frontend Integration</div>
              <div style={styles.statusContainer}>
                <span style={connected ? styles.statusDot : styles.statusDotDisconnected}></span>
                <span style={styles.statusText}>
                  {connected ? 'Connected to Backend' : 'Disconnected'}
                </span>
              </div>
            </div>
            
            <div style={styles.inputSection}>
              <label style={styles.inputLabel}>Stock Symbol</label>
              <input
                type="text"
                value={symbol}
                onChange={(e) => handleSymbolChange(e.target.value)}
                style={styles.input}
                placeholder="AAPL"
                maxLength={5}
              />
            </div>
          </div>

          {error && (
            <div style={styles.errorMessage}>
              <strong>⚠️ Error:</strong> {error}
            </div>
          )}

          {/* Popular Stocks */}
          <div style={styles.stockButtons}>
            {popularStocks.map(stock => (
              <button
                key={stock.symbol}
                onClick={() => handleSymbolChange(stock.symbol)}
                style={{
                  ...styles.stockButton,
                  ...(symbol === stock.symbol ? styles.stockButtonActive : {})
                }}
              >
                {stock.symbol}
              </button>
            ))}
          </div>

          {/* Price Display */}
          <div style={styles.priceGrid}>
            <div style={styles.priceCard}>
              <div style={styles.priceLabel}>Current Price</div>
              <div style={{...styles.priceValue, color: getPriceColor()}}>
                ${currentPrice > 0 ? currentPrice.toFixed(2) : '---'}
              </div>
            </div>
            
            <div style={styles.priceCard}>
              <div style={styles.priceLabel}>Change</div>
              <div style={{...styles.priceValue, color: parseFloat(change.value) >= 0 ? '#22c55e' : '#ef4444'}}>
                {parseFloat(change.value) >= 0 ? '+' : ''}{change.value.toFixed(2)}
              </div>
            </div>
            
            <div style={styles.priceCard}>
              <div style={styles.priceLabel}>Change %</div>
              <div style={{...styles.priceValue, color: parseFloat(change.percentage) >= 0 ? '#22c55e' : '#ef4444'}}>
                {parseFloat(change.percentage) >= 0 ? '+' : ''}{change.percentage.toFixed(2)}%
              </div>
            </div>
            
            {stockInfo && (
              <>
                <div style={styles.priceCard}>
                  <div style={styles.priceLabel}>High</div>
                  <div style={{...styles.priceValue, color: '#22c55e'}}>
                    ${stockInfo.high?.toFixed(2) || '---'}
                  </div>
                </div>
                
                <div style={styles.priceCard}>
                  <div style={styles.priceLabel}>Low</div>
                  <div style={{...styles.priceValue, color: '#ef4444'}}>
                    ${stockInfo.low?.toFixed(2) || '---'}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Chart Card */}
        <div style={styles.card}>
          <h2 style={styles.chartTitle}>Live Price Movement</h2>
          
          <div style={styles.chartContainer}>
           <canvas ref={chartRef}></canvas>
           {stockData.length === 0 && (
  <div style={styles.loading}>
    <div style={styles.loadingContent}>
      <div style={styles.spinner}></div>
      <p style={styles.loadingText}>
        {connected ? `Waiting for ${symbol} trade data...` : 'Connecting to backend...'}
      </p>
    </div>
  </div>
)}

          </div>
        </div>

        {/* Info Note */}
        <div style={styles.note}>
          <p style={styles.noteText}>
            💡 <strong>Full Stack App:</strong> Frontend connects to Node.js backend (port 8000) which fetches real-time data from Finnhub API. 
            Backend provides REST APIs and WebSocket connection. Make sure backend server is running!
          </p>
        </div>
      </div>
    </div>
  );
};