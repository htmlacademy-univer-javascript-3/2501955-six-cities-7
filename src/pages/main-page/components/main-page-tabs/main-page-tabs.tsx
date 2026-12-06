import classNames from 'classnames';
import { memo, type ReactElement } from 'react';
import { CityName } from '@six-cities/enums/city-name';

type MainPageTabsProps = {
  activeTab: CityName;
  onTabChange: (tab: CityName) => void;
};

function MainPageTabs({
  activeTab,
  onTabChange,
}: MainPageTabsProps): ReactElement {
  return (
    <div className="tabs">
      <section className="locations container">
        <ul className="locations__list tabs__list">
          {Object.values(CityName).map((tab) => (
            <li className="locations__item" key={tab}>
              <a
                className={classNames('locations__item-link', 'tabs__item', {
                  'tabs__item--active': tab === activeTab,
                })}
                href="#"
                onClick={(event) => {
                  event.preventDefault();
                  if (tab !== activeTab) {
                    onTabChange(tab);
                  }
                }}
              >
                <span>{tab}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

const MemoizedMainPageTabs = memo(MainPageTabs);

export default MemoizedMainPageTabs;
