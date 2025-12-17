import './index.css'

const FiltersGroup = (props) => {
    const {
        categoryOptions,
        ratingsList,
        activeCategoryId,
        activeRatingId,
        changeCategory,
        changeRating,
        clearFilter,
    } = props

    return (
        <div className="filters-group-container">
            <h1 className="category-heading">Category</h1>
            <ul className="category-list">
                {categoryOptions.map((eachItem) => (
                    <li className="category-item" key={eachItem.categoryId}>
                        <button
                            type="button"
                            className={`category-btn ${
                                eachItem.categoryId === activeCategoryId ? 'active' : ''
                            }`}
                            onClick={() => changeCategory(eachItem.categoryId)}
                        >
                            <p
                                className={`category-name ${
                                    eachItem.categoryId === activeCategoryId ? 'active' : ''
                                }`}
                            >
                                {eachItem.name}
                            </p>
                        </button>
                    </li>
                ))}
            </ul>
            <h1 className="rating-heading">Rating</h1>
            <ul className="rating-list">
                {ratingsList.map((eachItem) => (
                    <li
                        className="rating-item"
                        key={eachItem.ratingId}
                        onClick={() => changeRating(eachItem.ratingId)}
                    >
                        {/* Switched from button to li onClick or keep button but match CSS */}
                        <button
                            type="button"
                            className={`rating-item ${
                                eachItem.ratingId === activeRatingId ? 'active' : ''
                            }`}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                padding: 0,
                                cursor: 'pointer',
                            }}
                        >
                            <img
                                src={eachItem.imageUrl}
                                alt={`rating ${eachItem.ratingId}`}
                                className="rating-image"
                            />
                            <span className="up">& up</span>
                        </button>
                    </li>
                ))}
            </ul>
            <button type="button" className="clear-btn" onClick={clearFilter}>
                clear Filters
            </button>
        </div>
    )
}

export default FiltersGroup
