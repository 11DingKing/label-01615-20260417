import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { store } from './store';
import App from './App';
import './styles/global.less';

const themeConfig = {
  token: {
    colorPrimary: '#0891b2',
    colorInfo: '#0284c7',
    borderRadius: 6,
    colorBgContainer: '#ffffff',
  },
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <ConfigProvider locale={zhCN} theme={themeConfig}>
        <App />
      </ConfigProvider>
    </Provider>
  </React.StrictMode>
);
