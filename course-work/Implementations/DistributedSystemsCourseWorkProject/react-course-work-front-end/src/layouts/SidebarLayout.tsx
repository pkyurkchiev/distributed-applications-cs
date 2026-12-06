import { useLocation, useSearchParams } from "react-router-dom";
import { brandsHook } from "../hooks/brandsHook";
import { categoryEndToId } from "../utils/categories";
import {
	StyledProgress,
	LoaderCenterContainer,
	SidebarBox,
	SidebarHeading,
	SidebarSubFilterContainer,
	SidebarSubFilterHeading,
	SidebarMessage,
	SidebarButton,
	SidebarButtonBoxStyle,
} from "../components/styled/StyledComponents";
import { useEffect, useState } from "react";
import { Slider, Typography } from "@mui/material";
import { priceRangeHook, PRICE_STEP } from "../hooks/pricesHook";

function SidebarLayout() {
	const location = useLocation();
	const [searchParams, setSearchParams] = useSearchParams();
	const selectedBrands = searchParams.getAll("brand");

	const pathParts = location.pathname.split("/");
	const currentEnd = pathParts[pathParts.length - 1];
	const categoryId = currentEnd ? categoryEndToId[currentEnd] : null;
	const { brands, isLoading } = brandsHook(categoryId);

	const toggleBrand = (brand: string) => {
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev);
			const current = next.getAll("brand");
			const updated = current.includes(brand) ? current.filter((b) => b !== brand) : [...current, brand];

			next.delete("brand");
			updated.forEach((b) => next.append("brand", b));
			return next;
		});
	};

	const [boundMin, boundMax] = priceRangeHook(categoryId);

	const urlMin = Number(searchParams.get("minPrice") ?? boundMin);
	const urlMax = Number(searchParams.get("maxPrice") ?? boundMax);

	const [sliderValue, setSliderValue] = useState<number[]>([urlMin, urlMax]);

	useEffect(() => {
		setSliderValue([urlMin, urlMax]);
	}, [urlMin, urlMax]);

	const commitPrice = (_: unknown, value: number | number[]) => {
		const [min, max] = value as number[];

		setSearchParams((prev) => {
			const next = new URLSearchParams(prev);

			if (min <= boundMin) next.delete("minPrice");
			else next.set("minPrice", String(min));

			if (max >= boundMax) next.delete("maxPrice");
			else next.set("maxPrice", String(max));

			return next;
		});
	};

	return (
		<>
			{location.pathname.startsWith("/category/") && (
				<SidebarBox>
					<SidebarHeading>Filters</SidebarHeading>

					<SidebarSubFilterContainer>
						{categoryId === 14 ? (
							<SidebarSubFilterHeading>Developers</SidebarSubFilterHeading>
						) : (
							<SidebarSubFilterHeading>Brands</SidebarSubFilterHeading>
						)}

						{isLoading ? (
							<LoaderCenterContainer>
								<StyledProgress size={40} thickness={5} enableTrackSlot />
							</LoaderCenterContainer>
						) : brands.length === 0 ? (
							<SidebarMessage>Brands for this category were not found.</SidebarMessage>
						) : (
							<SidebarButtonBoxStyle>
								{brands.map((brand) => {
									return (
										<SidebarButton
											key={brand}
											value={brand}
											selected={selectedBrands.includes(brand)}
											onChange={() => toggleBrand(brand)}
										>
											{brand}
										</SidebarButton>
									);
								})}
							</SidebarButtonBoxStyle>
						)}
					</SidebarSubFilterContainer>

					{boundMax > boundMin && (
						<SidebarSubFilterContainer>
							<SidebarSubFilterHeading>Price</SidebarSubFilterHeading>
							<Slider
								value={sliderValue}
								min={boundMin}
								max={boundMax}
								step={PRICE_STEP}
								onChange={(_, value) => setSliderValue(value as number[])}
								onChangeCommitted={commitPrice}
								valueLabelDisplay="auto"
								valueLabelFormat={(v) => `${v} €`}
								disableSwap={false}
								sx={{ color: "rgb(80, 80, 80)" }}
							/>
							<Typography
								sx={{
									color: "rgb(200, 200, 200)",
									fontSize: "1em",
									textAlign: "center",
									fontWeight: 500,
								}}
							>
								{sliderValue[0]} € - {sliderValue[1]} €
							</Typography>
						</SidebarSubFilterContainer>
					)}
				</SidebarBox>
			)}
		</>
	);
}

export default SidebarLayout;
