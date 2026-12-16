module Jekyll
  module HideCustomBibtex
    def hideCustomBibtex(input)
	    keywords = @context.registers[:site].config['filtered_bibtex_keywords']

	    keywords.each do |keyword|
		    input = input.gsub(/^.*\b#{keyword}\b *= *\{.*$\n/, '')
	    end

      # Clean superscripts in author lists
      input = input.gsub(/^.*\bauthor\b *= *\{.*$\n/) { |line| line.gsub(/[*†‡§¶‖&^]/, '') }

      # Preserve model names when a bibliography style converts titles to sentence case.
      input = input.gsub(/^\s*title\s*=.*$/) do |line|
        line.gsub(/\b(Unison|InteractiveAvatar|GeoMMBench|GeoMMAgent|OwlSight)\b(?!\})/, '{\1}')
      end
      input.sub(/,\s*\}\s*\z/, "\n}")
    end
  end
end

Liquid::Template.register_filter(Jekyll::HideCustomBibtex)
