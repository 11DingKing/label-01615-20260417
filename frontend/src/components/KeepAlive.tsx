import React, { Suspense, useMemo } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { Spin } from 'antd';
import { componentMap, defaultPathComponentMap, buildPathComponentMap } from '../router/componentRegistry';

export default function KeepAlive() {
  const { tabs, activeKey } = useSelector((s: RootState) => s.tab);
  const menus = useSelector((s: RootState) => s.menu.menus);

  // 根据菜单数据动态构建路径映射，兜底使用默认映射
  const pathMap = useMemo(() => {
    if (menus.length > 0) {
      return { ...defaultPathComponentMap, ...buildPathComponentMap(menus) };
    }
    return defaultPathComponentMap;
  }, [menus]);

  // 为每个已打开的 tab 渲染组件，通过 display 控制显隐
  const renderedTabs = useMemo(() => {
    return tabs.map((tab) => {
      const compName = pathMap[tab.key];
      const Comp = compName ? componentMap[compName] : undefined;
      if (!Comp) return null;
      return (
        <div
          key={tab.key}
          style={{ display: tab.key === activeKey ? 'block' : 'none', height: '100%' }}
        >
          <Suspense
            fallback={
              <div style={{ padding: 40, textAlign: 'center' }}>
                <Spin size="large" />
              </div>
            }
          >
            <Comp />
          </Suspense>
        </div>
      );
    });
  }, [tabs, activeKey, pathMap]);

  return <div style={{ height: '100%' }}>{renderedTabs}</div>;
}
